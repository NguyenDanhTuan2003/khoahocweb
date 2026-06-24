const express = require('express')
const router = express.Router()
const productController = require('../controllers/productController')
const authMiddleware = require('../middlewares/authMiddleware')
const checkroleMid = require('../middlewares/checkroleMiddleware')


router.get('/mycourse',authMiddleware,productController.mycourse)
router.get('/product', authMiddleware, checkroleMid('product:view'), productController.show)
router.get('/product/search', productController.search)
router.get('/product/:id', productController.showbyid)

module.exports = router