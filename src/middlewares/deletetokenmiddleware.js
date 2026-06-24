const tokenModel = require('../models/tokenModel')

const deleteToken = async (req, res, next) => {
    try {
        const refrestoken = req.cookies.refreshtoken;
        const { _id, role_id } = req.user
        const delete1 = await tokenModel.deleteOne({
            user_id: _id,
            refrestoken: refrestoken
        })
        res.clearCookie('accesstoken')
        res.clearCookie('refreshtoken')
        return next()

    }
    catch (err) {
        console.log(err)
        return res.redirect('/login')
    }
}
module.exports = deleteToken