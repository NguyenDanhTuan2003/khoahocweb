const jwt = require('jsonwebtoken');
const { tudongdientoken } = require('../services/tokenService')
const Usermodel = require('../models/userModel')
const tokenModel = require('../models/tokenModel')
const authMiddleware = async (req, res, next) => {
    const accesstoken1 = req.cookies.accesstoken
    const refreshtoken1 = req.cookies.refreshtoken

    if (!refreshtoken1) {
        return res.redirect('/login')
    }

    try {
        const decodeaccess = jwt.verify(accesstoken1, 'Tuan12345')
        req.user = decodeaccess
        next()
    }
    catch (err) {
        if (!refreshtoken1) {
            return res.redirect('/login')
        }
        try {
            const decoderefresh = jwt.verify(refreshtoken1, 'Tuan1234567')
            const abc = await tokenModel.findOne({ refreshtoken: refreshtoken1, user_id: decoderefresh._id }).lean()
            if (!abc) {
                return res.redirect('/login')
            }
            else if (abc.expiresAt < Date.now()) {
                return res.redirect('/login')
            }

            const user = await Usermodel.findOne({
                _id: decoderefresh._id

            }).lean()
            await tokenModel.deleteOne({
                refreshtoken: refreshtoken1
            })
            const { accesstoken, refreshtoken } = tudongdientoken(user)
            res.cookie('accesstoken', accesstoken, {
                httpOnly: true,
                maxAge: 15 * 60 * 1000
            })
            res.cookie('refreshtoken', refreshtoken, {
                httpOnly: true,
                maxAge: 7 * 24 * 60 * 60 * 1000
            })
            await tokenModel.create({
                user_id: user._id,
                refreshtoken: refreshtoken,
                expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
            })
            req.user = {
                _id: user._id,
                role_id: user.role_id,
            }
            next()
        }
        catch (referr) {
            return res.redirect('/login')
        }

    }

}
module.exports = authMiddleware