const express = require('express');
const router = express.Router()
const adminController = require('../controllers/adminController')
const authMiddleware = require('../middlewares/authMiddleware')
const checkroleMid = require('../middlewares/checkroleMiddleware')

router.get('/orders',authMiddleware,checkroleMid('product:edit'), adminController.showPending)
router.post('/orders/:id',authMiddleware,checkroleMid('product:edit'), adminController.completeOrder)
module.exports = router