const supabase = require('../lib/supabase')

const isUUID = (id) => /^[0-9a-fA-F-]{36}$/.test(id)

// GET /api/history — get current user's search history
const getHistory = async (req, res) => {
  const user_id = req.user.id
  console.log('[DEBUG] getHistory called for user:', user_id)

  try {
    const { data, error } = await supabase
      .from('search_history')
      .select('id, cuisine_type, category, ingredients, created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .limit(50)

    console.log('[DEBUG] fetched search_history:', data?.length, 'records. Error:', error)

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      })
    }

    return res.status(200).json({
      success: true,
      data: data,
    })
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
    })
  }
}

// DELETE /api/history/:id — delete one history entry
const deleteHistoryEntry = async (req, res) => {
  const { id } = req.params
  const user_id = req.user.id

  // validate UUID
  if (!isUUID(id)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid UUID format',
    })
  }

  try {
    const { data, error } = await supabase
      .from('search_history')
      .delete()
      .eq('id', id)
      .eq('user_id', user_id)
      .select()

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      })
    }

    // handle not found
    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'History entry not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'History entry deleted',
    })
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
    })
  }
}

module.exports = { getHistory, deleteHistoryEntry }