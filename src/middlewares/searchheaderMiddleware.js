module.exports = ((req, res, next) => {
    // Tự động "hứng" từ khóa từ URL (nếu có)
    // Và lưu nó vào res.locals để tất cả file hbs đều đọc được
    res.locals.searchKeyword = req.query.s || '';
    next();
});