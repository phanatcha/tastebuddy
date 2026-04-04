const express = require('express')
const router = express.Router()
const { getHistory, deleteHistoryEntry } = require('../controllers/historyController')
const authMiddleware = require('../middleware/auth')

/**
 * @swagger
 * tags:
 *   name: History
 *   description: User search history management
 */


/**
 * @swagger
 * /api/history:
 *   get:
 *     summary: Get current user's search history
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved search history
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 history:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         example: "550e8400-e29b-41d4-a716-446655440000"
 *                       cuisine_type:
 *                         type: string
 *                         example: "Western"
 *                       category:
 *                         type: string
 *                         example: "Noodle"
 *                       ingredients:
 *                         type: string
 *                         example: "eggs, cheese"
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/', authMiddleware, getHistory)

/**
 * @swagger
 * /api/history/{id}:
 *   delete:
 *     summary: Delete a specific history entry
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: History entry UUID
 *         schema:
 *           type: string
 *           format: uuid
 *           example: "550e8400-e29b-41d4-a716-446655440000"
 *     responses:
 *       200:
 *         description: History entry deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: History entry deleted
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.delete('/:id', authMiddleware, deleteHistoryEntry)

module.exports = router