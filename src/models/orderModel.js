const mongoose = require('mongoose');
const Schema = mongoose.Schema

const orderSchema = new Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'complete', 'reject', 'refund_pending', 'refunded'],
    },
    products: [
        {
            product_id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },
            // kho số bao nhiêu
            batch: {
                type: Number,
                required: true
            },
            cost_price: {
                type: Number,
                required: true
            },
            sale_price: {
                type: Number,
                required: true
            },
            // số lượng 1 sản phầm trong 1 đơn 
            quantity: {
                type: Number,
                required: true,
                default: 1,
            }
        }
    ],
    // tổng tiền của 1 đơn
    total_amount: {
        type: Number,
        require: true
    }

}, {
    timestamps: true,
    collection: 'order'
})
const Order = mongoose.model('Order', orderSchema)
module.exports = Order