const express = require('express')
const router = express.Router()
const { getHotRecipes } = require('../controllers/hotController')

/**
 * @swagger
 * tags:
 *   name: Hot Recipes
 *   description: Top liked recipes based on user interactions
 */

/**
 * @swagger
 * /api/hot:
 *   get:
 *     summary: Get top 3 hot recipes (most liked)
 *     tags: [Hot Recipes]
 *     responses:
 *       200:
 *         description: Successfully retrieved hot recipes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 hot:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         example: "550e8400-e29b-41d4-a716-446655440000"
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                       cuisine_type:
 *                         type: string
 *                       cooking_time:
 *                         type: integer
 *                       difficulty:
 *                         type: string
 *                       category:
 *                         type: string
 *                       images:
 *                         type: object
 *                         properties:
 *                           cover:
 *                             type: string
 *                             nullable: true
 *                           gallery:
 *                             type: array
 *                             items:
 *                               type: string
 *                       thumbsUp:
 *                         type: integer
 *                         example: 15
 *       500:
 *         description: Server error
 */
router.get('/', getHotRecipes)

module.exports = router