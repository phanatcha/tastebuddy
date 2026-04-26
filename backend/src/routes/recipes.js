const express = require('express')
const router = express.Router()
const { searchRecipes, getRecipeById, getAllRecipes } = require('../controllers/recipeController')
const supabase = require('../lib/supabase')
const optionalAuth = require('../middleware/optionalAuth')

/**
 * @swagger
 * tags:
 *   name: Recipes
 *   description: Recipe browsing and search
 */

/**
 * @swagger
 * /api/recipes:
 *   get:
 *     summary: Get all recipes (preview)
 *     tags: [Recipes]
 *     responses:
 *       200:
 *         description: List of recipes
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
 *                       id:
 *                         type: string
 *                         format: uuid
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
 *       500:
 *         description: Server error
 */
router.get('/debug', async (req, res) => {
  const { data, error } = await supabase.rpc('get_search_history_schema', {})
  // Fallback if rpc fails
  const { data: qData, error: qError } = await supabase.from('search_history').select('*').limit(1)
  res.json({ rpc: { data, error }, direct: { data: qData, error: qError } })
})

router.get('/', getAllRecipes)

/**
 * @swagger
 * /api/recipes/{id}:
 *   get:
 *     summary: Get full recipe details by ID
 *     tags: [Recipes]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Recipe UUID
 *         schema:
 *           type: string
 *           format: uuid
 *           example: "550e8400-e29b-41d4-a716-446655440000"
 *     responses:
 *       200:
 *         description: Recipe details retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     title:
 *                       type: string
 *                     description:
 *                       type: string
 *                     cuisine_type:
 *                       type: string
 *                     cooking_time:
 *                       type: integer
 *                     difficulty:
 *                       type: string
 *                     category:
 *                       type: string
 *                     images:
 *                       type: object
 *                     ingredients:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           quantity_value:
 *                             type: number
 *                           quantity_unit:
 *                             type: string
 *                           note:
 *                             type: string
 *                           ingredients:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                     tags:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           tags:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *       400:
 *         description: Invalid UUID
 *       404:
 *         description: Recipe not found
 *       500:
 *         description: Server error
 */
router.get('/:id', getRecipeById)

/**
 * @swagger
 * /api/recipes/search:
 *   post:
 *     summary: Search recipes based on preferences (returns top 3 suggestions)
 *     tags: [Recipes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cuisine_type:
 *                 type: string
 *                 example: "Western"
 *               category:
 *                 type: string
 *                 example: "Pasta"
 *               ingredients:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["egg", "cheese"]
 *     responses:
 *       200:
 *         description: Top 3 recipe suggestions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   maxItems: 3
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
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
 *       400:
 *         description: Missing search criteria
 *       500:
 *         description: Server error
 */
router.post('/search', optionalAuth, searchRecipes)

module.exports = router