const supabase = require('../lib/supabase')

// Optional auth on search (to save history if logged in)
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1]

    const { data, error } = await supabase.auth.getUser(token)

    if (!error && data?.user) {
      req.user = data.user
    }
  }

  next()
}

module.exports = optionalAuth