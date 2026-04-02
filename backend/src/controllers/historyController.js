const supabase = require('../lib/supabase')

// GET /api/history — get current user's search history
const getHistory = async (req, res) => {
  const user_id = req.user.id

  try {
    const { data, error } = await supabase
      .from('search_history')
      .select('id, cuisine_type, category, ingredients, created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ history: data })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

// DELETE /api/history/:id — delete one history entry
const deleteHistoryEntry = async (req, res) => {
  const { id } = req.params
  const user_id = req.user.id

  try {
    const { error } = await supabase
      .from('search_history')
      .delete()
      .eq('id', id)
      .eq('user_id', user_id) // users can only delete their own entries

    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ message: 'History entry deleted' })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

module.exports = { getHistory, deleteHistoryEntry }