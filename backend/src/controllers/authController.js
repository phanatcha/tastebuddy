const supabase = require('../lib/supabase')
const jwt = require('jsonwebtoken')

// POST /api/auth/signup
const signup = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (error) {
    return res.status(400).json({ error: error.message })
  }

  // Insert into public.profiles (linked to auth.users)
  await supabase.from('profiles').insert({
    id: data.user.id,
    email: data.user.email,
  })

  const token = jwt.sign(
    { id: data.user.id, email: data.user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  return res.status(201).json({ token, user: { id: data.user.id, email: data.user.email } })
}

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  const token = jwt.sign(
    { id: data.user.id, email: data.user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  return res.status(200).json({ token, user: { id: data.user.id, email: data.user.email } })
}

module.exports = { signup, login }