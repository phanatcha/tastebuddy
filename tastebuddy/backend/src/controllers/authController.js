const supabase = require('../lib/supabase')

// SIGN UP
const signup = async (req, res) => {
  const { email, password } = req.body

  const { data, error } = await supabase.auth.signUp({
    email,
    password
  })

  if (error) {
    return res.status(400).json({ error: error.message })
  }

  if (data.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: data.user.id,
        email: data.user.email
      })

    if (profileError) {
      console.error('Profile insert error:', profileError.message)
    }
  }

  // return response
  return res.json({
    user: data.user,
    session: data.session
  })
}

// LOGIN
const login = async (req, res) => {
  const { email, password } = req.body

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    return res.status(400).json({ error: error.message })
  }

  return res.json({
    access_token: data.session.access_token
  })
}

module.exports = {
  signup,
  login
}