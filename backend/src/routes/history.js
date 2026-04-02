const express = require('express')
const router = express.Router()
const { getHistory, deleteHistoryEntry } = require('../controllers/historyController')
const authMiddleware = require('../middleware/auth')

router.get('/', authMiddleware, getHistory)
router.delete('/:id', authMiddleware, deleteHistoryEntry)

module.exports = router