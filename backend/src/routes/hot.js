const express = require('express')
const router = express.Router()
const { getHotRecipes } = require('../controllers/hotController')

router.get('/', getHotRecipes)

module.exports = router