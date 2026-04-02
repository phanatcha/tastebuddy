const supabase = require('../lib/supabase')

/**
 * POST /api/likes
 * Body: { recipe_id, is_liked: true | false | null }
 */
const toggleLike = async (req, res) => {
  const { recipe_id, is_liked } = req.body
  const user_id = req.user.id

  if (!recipe_id || is_liked === undefined) {
    return res.status(400).json({
      error: 'recipe_id and is_liked (true/false/null) are required'
    })
  }

  try {
    // Check existing interaction
    const { data: existing, error: fetchError } = await supabase
      .from('interactions')
      .select('id')
      .eq('user_id', user_id)
      .eq('recipe_id', recipe_id)
      .maybeSingle()

    if (fetchError) {
      return res.status(500).json({ error: fetchError.message })
    }

    //  REMOVE interaction
    if (is_liked === null) {
      if (!existing) {
        return res.status(200).json({
          message: 'Nothing to remove',
          is_liked: null
        })
      }

      await supabase
        .from('interactions')
        .delete()
        .eq('id', existing.id)

      return res.status(200).json({
        message: 'Interaction removed',
        is_liked: null
      })
    }

    //  UPDATE existing
    if (existing) {
      await supabase
        .from('interactions')
        .update({ is_liked })
        .eq('id', existing.id)

      return res.status(200).json({
        message: 'Interaction updated',
        is_liked
      })
    }

    //  INSERT new
    await supabase
      .from('interactions')
      .insert({
        user_id,
        recipe_id,
        is_liked
      })

    return res.status(201).json({
      message: 'Interaction created',
      is_liked
    })

  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}


/**
 * GET /api/likes/:recipe_id
 * Get like/dislike count + current user's choice
 */
const getLikeCount = async (req, res) => {
  const { recipe_id } = req.params
  const user_id = req.user?.id // optional (public route)

  try {
    const { data, error } = await supabase
      .from('interactions')
      .select('user_id, is_liked')
      .eq('recipe_id', recipe_id)
      .not('is_liked', 'is', null)

    if (error) return res.status(500).json({ error: error.message })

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
      recipe_id: Number(recipe_id),
      thumbsUp,
      thumbsDown,
      userChoice // true | false | null
    })

  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}


/**
 * GET /api/likes/user/me
 * Get all current user's interactions
 */
const getUserLikes = async (req, res) => {
  const user_id = req.user.id

  try {
    const { data, error } = await supabase
      .from('interactions')
      .select('recipe_id, is_liked, created_at')
      .eq('user_id', user_id)
      .not('is_liked', 'is', null)

    if (error) return res.status(500).json({ error: error.message })

    return res.status(200).json({
      likes: data
    })

  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

module.exports = {
  toggleLike,
  getLikeCount,
  getUserLikes
}