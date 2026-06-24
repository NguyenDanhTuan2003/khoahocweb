const jwt = require('jsonwebtoken')
const roleModel = require('../models/roleModel')
const permissionModel = require('../models/permissionModel')


const checkperMid = (quyenxuly) => {
    return async (req, res, next) => {
        try {
            const id = req.user._id
            const role_id = req.user.role_id
            const dulieuper = await roleModel.findOne({
                _id: role_id
            }).lean()
            const quyenhan = dulieuper.permission_id
            const quyenchinhthuc = await permissionModel.find({
                _id: { $in: quyenhan }
            }).lean()
            const slug_chinh = quyenchinhthuc.map(q => {
                return q.slug
            })
            if (slug_chinh.includes(quyenxuly)) {
                return next()
            }
            else {
                req.flash('error', 'Bạn không có quyền truy cập trang này!');
                return res.redirect('/product');
            }
        }
        catch (err) {
            console.log(err)
            return res.redirect('/login')
        }


    }


}
module.exports = checkperMid
