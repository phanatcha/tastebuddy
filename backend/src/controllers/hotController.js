const supabase = require('../lib/supabase')

const getHotRecipes = async (req, res) => {
  try {
    const { data: interactions, error } = await supabase
      .from('interactions')
      .select('recipe_id')
      .eq('is_liked', true)
      
    if (error) return res.status(500).json({ error: error.message })

  if (!interactions || interactions.length === 0) {
    // fallback
    const { data: recipes, error: recipeError } = await supabase
      .from('recipes')
      .select(`
        id, title, description, cuisine_type, cooking_time, difficulty, category,
        recipe_images ( image_url, is_cover, order_index )
      `)
      .limit(3)

    if (recipeError) {
      return res.status(500).json({ error: recipeError.message })
    }

    const hot = recipes.map(recipe => {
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
        },
        thumbsUp: 0
      }
    })

    return res.status(200).json({ hot })
  }

    // Count likes
    const counts = interactions.reduce((acc, { recipe_id }) => {
      acc[recipe_id] = (acc[recipe_id] || 0) + 1
      return acc
    }, {})

    // Top 3
    const top3 = Object.entries(counts)
      .map(([id, thumbsUp]) => ({
        id: id,
        thumbsUp,
      }))
      .sort((a, b) => b.thumbsUp - a.thumbsUp)
      .slice(0, 3)

    const ids = top3.map(r => r.id)

    // Fetch recipes
    const { data: recipes, error: recipeError } = await supabase
      .from('recipes')
      .select(`
        id, title, description, cuisine_type, cooking_time, difficulty, category,
        recipe_images ( image_url, is_cover, order_index )
      `)
      .in('id', ids)

      

    if (recipeError) return res.status(500).json({ error: recipeError.message })


    // Merge + structure images
    const hot = top3.map(top => {
      const recipe = recipes.find(r => r.id === top.id)
      if (!recipe) return null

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
        },

        thumbsUp: top.thumbsUp
      }
    }).filter(Boolean)
    
    return res.status(200).json({ hot })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

module.exports = { getHotRecipes }