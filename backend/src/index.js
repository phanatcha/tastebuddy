require('dotenv').config()
const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/auth')
const recipeRoutes = require('./routes/recipes')
const likesRoutes = require('./routes/likes')
const historyRoutes = require('./routes/history')
const hotRoutes = require('./routes/hot')

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }))
app.use(express.json())

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/recipes', recipeRoutes)
app.use('/api/likes', likesRoutes)
app.use('/api/history', historyRoutes)
app.use('/api/hot', hotRoutes)

// 404 handler
app.use((req, res) => res.status(404).json({ error: 'Route not found' }))

app.listen(PORT, () => {
  console.log(`TasteBuddy backend running on port ${PORT}`)
})