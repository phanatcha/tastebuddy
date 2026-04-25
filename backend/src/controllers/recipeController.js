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

//  POST /api/recipes/search 
const searchRecipes = async (req, res) => {
  try {
    const { cuisine_type, category, ingredients = [] } = req.body
    const userId = req.user?.id || null
    
    console.log(`[DEBUG] searchRecipes - Auth userId resolved as: ${userId}, Query ingredients:`, ingredients)

    if (!cuisine_type && !category && ingredients.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Provide at least cuisine_type, category, or ingredients'
      })
    }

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

    if (error) {
      return res.status(500).json({ success: false, error: error.message })
    }

    // scoring system
    const scored = recipes.map(recipe => {
      let score = 0

      const recipeIngNames = (recipe.recipe_ingredients || [])
        .map(ri => ri.ingredients?.name?.toLowerCase() || '')

      ingredients.forEach(ing => {
        if (recipeIngNames.some(n => n.includes(ing.toLowerCase()))) {
          score += 2
        }
      })

      if (cuisine_type && recipe.cuisine_type?.toLowerCase().includes(cuisine_type.toLowerCase())) {
        score += 1
      }

      if (category && recipe.category?.toLowerCase().includes(category.toLowerCase())) {
        score += 1
      }

      return { ...recipe, matchScore: score }
    })

    scored.sort((a, b) => b.matchScore - a.matchScore)
    const top3 = scored.slice(0, 3)

    // save history (regardless of match outcomes to record user intent)
    if (userId && (cuisine_type || category || ingredients.length > 0)) {
      console.log(`[DEBUG] Inserting history for ${userId}...`)
      const insertRes = await supabase.from('search_history').insert({
        user_id: userId,
        cuisine_type: cuisine_type || null,
        category: category || null,
        ingredients
      })
      console.log(`[DEBUG] Insert history result:`, insertRes)
    } else {
      console.log(`[DEBUG] Skipping history save - Missing Auth or Empty Filters. userId: ${userId}`)
    }

    const formatted = top3.map(formatRecipe)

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