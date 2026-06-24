const express = require('express')
const router = express.Router()
const thanhtoanController = require('../controllers/thanhtoanController')
const authMiddleware = require('../middlewares/authMiddleware')


router.get('/cart',authMiddleware,thanhtoanController.cart)
router.get('/order-success',thanhtoanController.orderSuccess)
router.post('/cart/create-order',authMiddleware,thanhtoanController.createOrder)
router.delete('/cart/delete/:id',authMiddleware,thanhtoanController.cart_delete)
router.post('/product/payment/:id',authMiddleware,thanhtoanController.product_detail)
router.post('/product/them/:id',authMiddleware,thanhtoanController.cart_them)

module.exports = router