const express = require('express')
const router = express.Router()
const { searchRecipes, getRecipeById, getAllRecipes } = require('../controllers/recipeController')
const authMiddleware = require('../middleware/auth')

// Optional auth on search (to save history if logged in)
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const jwt = require('jsonwebtoken')
    try {
      req.user = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET)
    } catch (_) {}
  }
  next()
}

router.get('/', getAllRecipes)
router.get('/:id', getRecipeById)
router.post('/search', optionalAuth, searchRecipes)

module.exports = router