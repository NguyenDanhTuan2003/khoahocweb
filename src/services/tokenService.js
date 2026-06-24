//mid này viết ra để tạo 2 token mới
const jwt = require('jsonwebtoken');
const tudongdientoken = (user) => {
    const accesstoken = jwt.sign({ _id: user._id, role_id: user.role_id }, 'Tuan12345', { expiresIn: '15m' })
    const refreshtoken = jwt.sign({ _id: user._id }, 'Tuan1234567', { expiresIn: '7d' })
    return { accesstoken, refreshtoken }
}
module.exports = { tudongdientoken }
