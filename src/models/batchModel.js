const mongoose = require('mongoose')
const Schema = mongoose.Schema

const batchSchema = new Schema({
    batch_number: Number,
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    costPrice: Number,
    salePrice: Number,
    createdAt: Date,
    // số lượng nhập
    quantity_imported: Number,
    // số lượng đã bán
    quantity_sold: Number,
    // số lượng còn lại
    quantity_remaining: Number,


}, {
    timestamps: true,
    collection: 'batch'
})

const Batch = mongoose.model('batch', batchSchema)

module.exports = Batch 
