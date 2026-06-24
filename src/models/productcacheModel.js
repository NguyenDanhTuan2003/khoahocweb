const mongoose = require('mongoose');
const Schema = mongoose.Schema
// Model này lưu bảng tạm render ra giao diện và phân trang
const productDisplayCacheSchema = new Schema({
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    vi_tri_hien_thi: { type: Number, required: true },
    current_price: { type: Number, required: true },
    price_tier: { type: Number, required: true },
    batch_number: { type: Number },

    title: { type: String, default: "" },
    description: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    instructor_id: { type: mongoose.Schema.Types.ObjectId },
    instructor_name: { type: String, default: "Ẩn danh" },
    instructor_avatar: { type: String, default: "" }
}, {
    timestamps: true,
    collection: 'product_display_cache'
});
const ProductCache = mongoose.model('ProductCache', productDisplayCacheSchema)
module.exports = ProductCache