const express = require('express')
const router = express.Router();
const commentController = require('../controllers/commentController')
const authMiddleware = require('../middlewares/authMiddleware')



router.post('/comment/create',authMiddleware,commentController.commentcreate)
router.put('/comment/edit',authMiddleware,commentController.commentedit)
router.get('/comment/create/:id',authMiddleware,commentController.comment)
router.get('/comment/edit/:id/:editid',authMiddleware,commentController.comment_edit)

module.exports = router
