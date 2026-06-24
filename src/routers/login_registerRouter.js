const express = require('express')
const router = express.Router()
const login_registerController = require('../controllers/login_registerController')
const authMiddleware = require('../middlewares/authMiddleware')
const deleteToken = require('../middlewares/deletetokenmiddleware.js')



router.get('/login', login_registerController.login)
router.post('/login', login_registerController.login_post)
router.get('/register', login_registerController.register)
router.post('/logout',authMiddleware, deleteToken, login_registerController.logout)
router.post('/register', login_registerController.register_post)

module.exports = router