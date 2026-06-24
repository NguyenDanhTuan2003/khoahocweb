const { tudongdientoken } = require('../services/tokenService')
const User = require('../models/userModel.js')
const TokenModel = require('../models/tokenModel')
const deleteToken = require('../middlewares/deletetokenmiddleware.js')
const jwt = require('jsonwebtoken')

class login_register {
    //[GET] /login
    login(req, res) {
        res.render('login_register/login', {
            hideHeader: true,
        })
    }
    //[POST] /login
    async login_post(req, res) {
        try {
            const refreshtoken1 = req.cookies.refreshtoken;
            const accesstoken1 = req.cookies.accesstoken;
            if(refreshtoken1){
                const giaima = jwt.verify(refreshtoken1, 'Tuan1234567');
                const iduser = giaima._id;
               
                const demsotoken = await TokenModel.countDocuments({
                    user_id: iduser
                })
                if(demsotoken > 10){
                    return res.send("tài khoản đã đăng nhập quá nhiều thiết bị hay đăng xuất bớt để vào");
                }
                 const deletetokenUser = await TokenModel.deleteOne({
                    user_id: iduser,
                    refrestoken:refreshtoken1
                })
                res.clearCookie('accesstoken')
                res.clearCookie('refreshtoken')
            }
            const email = req.body.email
            const password = req.body.password
            const user = await User.findOne({ email: email, password: password }).lean()

            if (user) {
                const { accesstoken, refreshtoken } = tudongdientoken(user)
                res.cookie('accesstoken', accesstoken, {
                    httpOnly: true,
                    maxAge: 15 * 60 * 1000
                })
                res.cookie('refreshtoken', refreshtoken, {
                    httpOnly: true,
                    maxAge: 7 * 24 * 60 * 60 * 1000
                })
                await TokenModel.create({
                    user_id: user._id,
                    refreshtoken: refreshtoken,
                    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000

                })
                const role_id = user.role_id
                if (role_id === 'super_admin' || role_id === 'admin') {
                    return res.redirect('/admin')
                }
                else {
                    return res.redirect('/product')
                }

            }
            return res.render('login_register/login', {
                err: 'sai thong tin',
                hideHeader: true,
            })
        }
        catch (err) {
            console.error(err); 
            res.status(500).send("Đã có lỗi xảy ra trên hệ thống.");
        }
    }
    //[GET] /register
    register(req, res) {
        res.render('login_register/register', {
            hideHeader: true,
        })
    }
    // //[POST] /register
    async register_post(req, res) {
        try {
            const username = req.body.username
            const email = req.body.email
            const password = req.body.password
            const checkemail = await User.findOne({
                email: email
            }).lean()
            var abc
            if (checkemail) {
                abc = "tài khoản đã đăng kí vui lòng dùng email khác"
                return res.render('login_register/register', {
                    err: abc,
                    hideHeader: true
                })
            }
            else {
                await User.create({
                    username: username,
                    password: password,
                    email: email,
                    role_id: 'user'
                })
                return res.render('login_register/register', {
                    success: 'Đăng kí thành công',
                    hideHeader: true
                })
            }

        }
        catch (err) {
            console.log(err)
        }

    }
    //[POST] /logout
    async logout(req, res) {
        try {
            return res.redirect('/login')
        }
        catch (err) {
            console.log(err)
        }
    }
}

module.exports = new login_register()