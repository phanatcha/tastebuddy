const express = require('express')
const router = express.Router()
const { toggleLike, getLikeCount, getUserLikes } = require('../controllers/likeController')
const authMiddleware = require('../middleware/auth')

router.get('/user/me', authMiddleware, getUserLikes)
router.get('/:recipe_id', getLikeCount)
router.post('/', authMiddleware, toggleLike)

module.exports = router