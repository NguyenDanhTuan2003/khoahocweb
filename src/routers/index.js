
const productRouter = require('./productRouter')
const login_register = require('./login_registerRouter')
const thanhtoanRouter = require('./thanhtoanRouter')
const adminRouter = require('./adminRouter')
const commentRouter = require('./commentRouter')

function router(app) {
    app.use('/', login_register)
    app.use('/', productRouter)
    app.use('/',thanhtoanRouter)
    app.use('/admin',adminRouter)
    app.use('/',commentRouter)

}
module.exports = router