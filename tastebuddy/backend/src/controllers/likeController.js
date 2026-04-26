const supabase = require('../lib/supabase')

// UUID validator
const isUUID = (id) => /^[0-9a-fA-F-]{36}$/.test(id)

/**
 * POST /api/likes
 * Body: { recipe_id, is_liked: true | false | null }
 */
const toggleLike = async (req, res) => {
  try {
    const { recipe_id, is_liked } = req.body
    const user_id = req.user.id

    // validation
    if (!recipe_id || is_liked === undefined) {
      return res.status(400).json({
        success: false,
        error: 'recipe_id and is_liked (true/false/null) are required'
      })
    }

    if (!isUUID(recipe_id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid recipe_id format'
      })
    }

    // check existing
    const { data: existing, error: fetchError } = await supabase
      .from('interactions')
      .select('id')
      .eq('user_id', user_id)
      .eq('recipe_id', recipe_id)
      .maybeSingle()

    if (fetchError) {
      return res.status(500).json({
        success: false,
        error: fetchError.message
      })
    }

    // REMOVE
    if (is_liked === null) {
      if (!existing) {
        return res.status(200).json({
          success: true,
          message: 'Nothing to remove',
          is_liked: null
        })
      }

      await supabase
        .from('interactions')
        .delete()
        .eq('id', existing.id)

      return res.status(200).json({
        success: true,
        message: 'Interaction removed',
        is_liked: null
      })
    }

    // UPDATE
    if (existing) {
      await supabase
        .from('interactions')
        .update({ is_liked })
        .eq('id', existing.id)

      return res.status(200).json({
        success: true,
        message: 'Interaction updated',
        is_liked
      })
    }

    // INSERT
    await supabase
      .from('interactions')
      .insert({
        user_id,
        recipe_id,
        is_liked
      })

    return res.status(201).json({
      success: true,
      message: 'Interaction created',
      is_liked
    })

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    })
  }
}


/**
 * GET /api/likes/:recipe_id
 */
const getLikeCount = async (req, res) => {
  try {
    const { recipe_id } = req.params
    const user_id = req.user?.id

    // UUID validation
    if (!isUUID(recipe_id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid recipe_id format'
      })
    }

    const { data, error } = await supabase
      .from('interactions')
      .select('user_id, is_liked')
      .eq('recipe_id', recipe_id)
      .not('is_liked', 'is', null)

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      })
    }

    let thumbsUp = 0
    let thumbsDown = 0
    let userChoice = null

    data.forEach(i => {
      if (i.is_liked === true) thumbsUp++
      else if (i.is_liked === false) thumbsDown++

      if (i.user_id === user_id) {
        userChoice = i.is_liked
      }
    })

    return res.status(200).json({
      success: true,
      recipe_id: recipe_id, 
      thumbsUp,
      thumbsDown,
      userChoice
    })

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    })
  }
}


/**
 * GET /api/likes/user/me
 */
const getUserLikes = async (req, res) => {
  try {
    const user_id = req.user.id

    const { data, error } = await supabase
      .from('interactions')
      .select('recipe_id, is_liked, created_at')
      .eq('user_id', user_id)
      .not('is_liked', 'is', null)

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      })
    }

    return res.status(200).json({
      success: true,
      data: data
    })

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    })
  }
}

module.exports = {
  toggleLike,
  getLikeCount,
  getUserLikes
}