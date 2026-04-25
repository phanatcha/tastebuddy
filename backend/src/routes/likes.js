const express = require('express')
const router = express.Router()
const { toggleLike, getLikeCount, getUserLikes } = require('../controllers/likeController')
const authMiddleware = require('../middleware/auth')

/**
 * @swagger
 * tags:
 *   name: Likes
 *   description: Like / dislike interactions on recipes
 */

/**
 * @swagger
 * /api/likes:
 *   post:
 *     summary: Like, dislike, or remove interaction for a recipe
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [recipe_id, is_liked]
 *             properties:
 *               recipe_id:
 *                 type: string
 *                 format: uuid
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *               is_liked:
 *                 type: boolean
 *                 nullable: true
 *                 description: true = like, false = dislike, null = remove
 *                 example: true
 *     responses:
 *       201:
 *         description: Interaction created
 *       200:
 *         description: Interaction updated or removed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Interaction updated
 *                 is_liked:
 *                   type: boolean
 *                   nullable: true
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/', authMiddleware, toggleLike)

/**
 * @swagger
 * /api/likes/{recipe_id}:
 *   get:
 *     summary: Get like/dislike count and current user's choice
 *     tags: [Likes]
 *     parameters:
 *       - name: recipe_id
 *         in: path
 *         required: true
 *         description: Recipe UUID
 *         schema:
 *           type: string
 *           format: uuid
 *           example: "550e8400-e29b-41d4-a716-446655440000"
 *     responses:
 *       200:
 *         description: Like stats retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 recipe_id:
 *                   type: string
 *                   format: uuid
 *                 thumbsUp:
 *                   type: integer
 *                   example: 10
 *                 thumbsDown:
 *                   type: integer
 *                   example: 2
 *                 userChoice:
 *                   type: boolean
 *                   nullable: true
 *                   example: true
 *       400:
 *         description: Invalid UUID
 *       500:
 *         description: Server error
 */
router.get('/:recipe_id', getLikeCount)

/**
 * @swagger
 * /api/likes/user/me:
 *   get:
 *     summary: Get current user's liked/disliked recipes
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User interactions retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       recipe_id:
 *                         type: string
 *                         format: uuid
 *                       is_liked:
 *                         type: boolean
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/user/me', authMiddleware, getUserLikes)

module.exports = router