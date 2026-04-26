const supabase = require('../lib/supabase')

// UUID validator
const isUUID = (id) => /^[0-9a-fA-F-]{36}$/.test(id)

// helper: format recipe 
const formatRecipe = (recipe) => {
  const sortedImages = (recipe.recipe_images || [])
    .sort((a, b) => a.order_index - b.order_index)

  const cover = sortedImages.find(img => img.is_cover)
  const gallery = sortedImages.filter(img => !img.is_cover)

  return {
    id: recipe.id,
    title: recipe.title,
    description: recipe.description,
    cuisine_type: recipe.cuisine_type,
    cooking_time: recipe.cooking_time,
    difficulty: recipe.difficulty,
    category: recipe.category,
    instructions: recipe.instructions || [],
    images: {
      cover: cover?.image_url || null,
      gallery: gallery.map(img => img.image_url)
    }
  }
}

// helper: fetch full recipe 
const fetchRecipeDetails = async (recipeIds) => {
  if (!Array.isArray(recipeIds) || recipeIds.length === 0) return []

  const { data, error } = await supabase
    .from('recipes')
    .select(`
      *,
      recipe_images ( image_url, is_cover, order_index ),
      recipe_ingredients (
        quantity_value, quantity_unit, note,
        ingredients ( name )
      ),
      recipe_tags (
        tags ( name )
      )
    `)
    .in('id', recipeIds)

  if (error) throw error
  return data
}

// GET /api/recipes 
const getAllRecipes = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select(`
        id, title, description, cuisine_type, cooking_time, difficulty, category,
        recipe_images ( image_url, is_cover, order_index )
      `)
      .order('title')

    if (error) {
      return res.status(500).json({ success: false, error: error.message })
    }

    const formatted = data.map(formatRecipe)

    return res.status(200).json({
      success: true,
      data: formatted
    })

  } catch (err) {
    return res.status(500).json({ success: false, error: err.message })
  }
}

// GET /api/recipes/:id 
const getRecipeById = async (req, res) => {
  try {
    const { id } = req.params

    //  UUID validation
    if (!isUUID(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid recipe ID'
      })
    }

    const [recipe] = await fetchRecipeDetails([id])

    if (!recipe) {
      return res.status(404).json({
        success: false,
        error: 'Recipe not found'
      })
    }

    return res.status(200).json({
      success: true,
      data: {
        ...formatRecipe(recipe),
        ingredients: recipe.recipe_ingredients,
        tags: recipe.recipe_tags
      }
    })

  } catch (err) {
    return res.status(500).json({ success: false, error: err.message })
  }
}

// --- search helpers ---

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Tokens shorter than 2 chars are ignored (too noisy); also dedupe.
const tokenize = (str) => {
  if (!str) return []
  const seen = new Set()
  return String(str)
    .toLowerCase()
    .split(/\s+/)
    .map(t => t.trim())
    .filter(t => t.length >= 2 && !seen.has(t) && seen.add(t))
}

// Score how well `text` matches `tokens`.
// Whole-word hit = 1.0, substring fallback = 0.4 (so "egg" still partially matches "egg yolk"
// without giving "eggplant" the same boost).
const scoreText = (text, tokens) => {
  if (!text) return 0
  const lower = String(text).toLowerCase()
  let score = 0
  for (const token of tokens) {
    const wb = new RegExp(`\\b${escapeRegex(token)}\\b`, 'i')
    if (wb.test(lower)) score += 1
    else if (lower.includes(token)) score += 0.4
  }
  return score
}

//  POST /api/recipes/search
const searchRecipes = async (req, res) => {
  try {
    const { q = '', cuisine_type, category, ingredients = [] } = req.body
    const userId = req.user?.id || null

    if (!q && !cuisine_type && !category && (!Array.isArray(ingredients) || ingredients.length === 0)) {
      return res.status(400).json({
        success: false,
        error: 'Provide at least q, cuisine_type, category, or ingredients'
      })
    }

    // Combine the free-text query with any structured ingredient terms into a single token set.
    const tokens = [
      ...tokenize(q),
      ...ingredients.flatMap(ing => tokenize(ing)),
    ]
    const phrase = String(q || '').trim().toLowerCase()

    let query = supabase
      .from('recipes')
      .select(`
        id, title, description, cuisine_type, cooking_time, difficulty, category,
        recipe_images ( image_url, is_cover, order_index ),
        recipe_ingredients (
          ingredients ( name )
        )
      `)

    // Structured filters narrow the candidate set in SQL (cheap).
    if (cuisine_type) query = query.ilike('cuisine_type', `%${cuisine_type}%`)
    if (category)     query = query.ilike('category', `%${category}%`)

    const { data: recipes, error } = await query

    if (error) {
      return res.status(500).json({ success: false, error: error.message })
    }

    // Field weights — tuned so a title hit dominates an incidental description mention.
    const W_TITLE = 5
    const W_INGREDIENTS = 3
    const W_DESCRIPTION = 1
    const W_CUISINE = 2
    const W_CATEGORY = 2
    const PHRASE_BONUS = 4   // whole-phrase appears in title

    const scored = recipes.map(recipe => {
      const ingNames = (recipe.recipe_ingredients || [])
        .map(ri => ri.ingredients?.name || '')
        .filter(Boolean)

      let score = 0
      score += scoreText(recipe.title, tokens) * W_TITLE
      score += ingNames.reduce((acc, n) => acc + scoreText(n, tokens), 0) * W_INGREDIENTS
      score += scoreText(recipe.description, tokens) * W_DESCRIPTION
      score += scoreText(recipe.cuisine_type, tokens) * W_CUISINE
      score += scoreText(recipe.category, tokens) * W_CATEGORY

      // Bonus for the entire phrase landing in the title (e.g. "fried rice" → "Egg Fried Rice")
      if (phrase.length >= 3 && (recipe.title || '').toLowerCase().includes(phrase)) {
        score += PHRASE_BONUS
      }

      return { recipe, score }
    })

    // Drop zero-score recipes — no more "top 3 regardless of relevance".
    const matches = scored
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(s => s.recipe)

    // save history (regardless of match outcomes to record user intent)
    if (userId && (q || cuisine_type || category || ingredients.length > 0)) {
      await supabase.from('search_history').insert({
        user_id: userId,
        cuisine_type: cuisine_type || null,
        category: category || null,
        ingredients: q ? [q, ...ingredients] : ingredients
      })
    }

    const formatted = matches.map(formatRecipe)

    return res.status(200).json({
      success: true,
      data: formatted
    })

  } catch (err) {
    return res.status(500).json({ success: false, error: err.message })
  }
}

module.exports = {
  searchRecipes,
  getRecipeById,
  getAllRecipes
}