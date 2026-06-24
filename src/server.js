const express = require('express')
const app = express()
const { engine } = require('express-handlebars');
const port = 3000
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');
const cron = require('node-cron');
const session = require('express-session');
const flash = require('connect-flash')
const cookieParser = require("cookie-parser");




app.use(session({
  secret: 'Tuan123456',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } 
}));
//flash
app.use(flash())
app.use((req, res, next) => {
    res.locals.error = req.flash('error'); 
    res.locals.success = req.flash('success');
    next();
});
//method override
const methodOverride = require('method-override')
// cookie
app.use(cookieParser());
//connect mongodb
const db = require('./config/mongodb.js')
// product cache reloa
const { updateProductDisplayCache } = require('./services/productCacheService.js')
cron.schedule('*/3 * * * *', () => {
    console.log('--- Cron Job: Bắt đầu cập nhật bảng tạm tự động định kỳ ---');
    updateProductDisplayCache();
});
// body parser
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
// method override 
app.use(methodOverride('_method'));
//middleware tìm kiếm
const searchheaderMiddleware = require('./middlewares/searchheaderMiddleware.js')
app.use(searchheaderMiddleware);
// router
const router = require('./routers/index.js')
router(app);

// template engine
app.engine(
    'hbs',
    engine({
        extname: '.hbs',
        helpers: {
            sum: (a, b) => a + b,
            json: (context) => JSON.stringify(context, null, 2),
            eq: (a, b) => a === b,
            includes: (array, value) => {
                if (!array) {
                    return false
                }
                else {
                    return array.includes(value)
                }

            },
            formatDate: (date) => {
            return new Date(date).toLocaleDateString('vi-VN');
        }
        }
    }),
);
// cấu hình các api cho frontend xem và lấy dữ liệu
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Dự Án Chia File',
      version: '1.0.0',
    },
    servers: [{ url: `http://localhost:${port}` }],
  },
  // Đổi từ 'routes' thành 'routers' cho khớp với thư mục của bạn
  apis: ['./routers/**/*.js'], 
};
const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
// static file 
app.use(express.static(path.join(__dirname, 'public')))
// logger
var morgan = require('morgan');
app.use(morgan('combined'));

// load lại dữ liệu khi mỗi 5 phút
db().then(() => {
    console.log('Đã kết nối MongoDB thành công!');
    updateProductDisplayCache();
}).catch(err => {
    console.error('Lỗi kết nối MongoDB:', err);
});

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, './resource/views'));

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})