const jwt = require('jsonwebtoken')
const tokenModel = require('../models/tokenModel')
module.exports = async (req,res,next) => {
    const refreshtoken = req.cookies.refreshtoken
    const accesstoken = req.cookies.accesstoken
    var andangnhap = true
    
    if(refreshtoken&&accesstoken){
        const decodeaccess = jwt.verify(accesstoken, 'Tuan12345')
        const checktoken = await tokenModel.findOne({
            refrestoken: refreshtoken,
            user_id: decodeaccess._id
        })
        if(checktoken){
            var andangnhap = false
        }
        else{
            andangnhap = true
        }
        req.andangnhap = andangnhap
    }
    else if(!refreshtoken&&accesstoken){
       const decodeaccess = jwt.verify(accesstoken, 'Tuan12345')
        const checktoken = await tokenModel.findOne({
            refrestoken: refreshtoken,
            user_id: decodeaccess._id
        })
        if(checktoken){
            var andangnhap = false
        }
        else{
            andangnhap = true
        }
        req.andangnhap = andangnhap
    }
    else if(refreshtoken&&!accesstoken){
       const decoderefresh = jwt.verify(refreshtoken, 'Tuan1234567')
        const checktoken = await tokenModel.findOne({
            refrestoken: refreshtoken,
            user_id: decoderefresh._id
        })
        if(checktoken){
            var andangnhap = false
        }
        else{
            andangnhap = true
        }
        req.andangnhap = andangnhap
    }
    else if(!refreshtoken&&!accesstoken){
        var andangnhap = false
        req.andangnhap = andangnhap
    }
    next()
}