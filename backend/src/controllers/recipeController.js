const supabase = require('../lib/supabase')

// ── helper: format recipe ─────────────────────────────────────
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

    images: {
      cover: cover?.image_url || null,
      gallery: gallery.map(img => img.image_url)
    }
  }
}

// ── helper: fetch full recipe ─────────────────────────────────
const fetchRecipeDetails = async (recipeIds) => {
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

// ── GET /api/recipes ─────────────────────────────────────────
const getAllRecipes = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select(`
        id, title, description, cuisine_type, cooking_time, difficulty, category,
        recipe_images ( image_url, is_cover, order_index )
      `)
      .order('title')

    if (error) return res.status(500).json({ error: error.message })

    const formatted = data.map(formatRecipe)

    return res.status(200).json({ recipes: formatted })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

// ── GET /api/recipes/:id ─────────────────────────────────────
const getRecipeById = async (req, res) => {
  const { id } = req.params

  try {
    const [recipe] = await fetchRecipeDetails([id])

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' })
    }

    return res.status(200).json({
      recipe: {
        ...formatRecipe(recipe),
        ingredients: recipe.recipe_ingredients,
        tags: recipe.recipe_tags
      }
    })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

// ── POST /api/recipes/search ─────────────────────────────────
const searchRecipes = async (req, res) => {
  const { cuisine_type, category, ingredients = [] } = req.body
  const userId = req.user?.id || null

  if (!cuisine_type && !category && ingredients.length === 0) {
    return res.status(400).json({
      error: 'Provide at least cuisine_type, category, or ingredients'
    })
  }

  try {
    let query = supabase
      .from('recipes')
      .select(`
        id, title, description, cuisine_type, cooking_time, difficulty, category,
        recipe_images ( image_url, is_cover, order_index ),
        recipe_ingredients (
          ingredients ( name )
        )
      `)

    if (cuisine_type) query = query.ilike('cuisine_type', `%${cuisine_type}%`)
    if (category)     query = query.ilike('category', `%${category}%`)

    const { data: recipes, error } = await query
    if (error) return res.status(500).json({ error: error.message })

    //  scoring system
    const scored = recipes.map(recipe => {
      let score = 0

      // Ingredient match 
      const recipeIngNames = (recipe.recipe_ingredients || [])
        .map(ri => ri.ingredients?.name?.toLowerCase() || '')

      ingredients.forEach(ing => {
        if (recipeIngNames.some(n => n.includes(ing.toLowerCase()))) {
          score += 2 // weight ingredient higher
        }
      })

      // Cuisine match bonus
      if (cuisine_type && recipe.cuisine_type?.toLowerCase().includes(cuisine_type.toLowerCase())) {
        score += 1
      }

      // Category match bonus
      if (category && recipe.category?.toLowerCase().includes(category.toLowerCase())) {
        score += 1
      }

      return {
        ...recipe,
        matchScore: score
      }
    })

    // sort + top 3
    scored.sort((a, b) => b.matchScore - a.matchScore)
    const top3 = scored.slice(0, 3)

    // save history
    if (userId && top3.length > 0) {
      await supabase.from('search_history').insert({
        user_id: userId,
        cuisine_type: cuisine_type || null,
        category: category || null,
        ingredients
      })
    }

    const formatted = top3.map(formatRecipe)

    return res.status(200).json({ results: formatted })

  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

module.exports = {
  searchRecipes,
  getRecipeById,
  getAllRecipes
}