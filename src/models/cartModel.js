const mongoose = require('mongoose')
const Schema = mongoose.Schema

const cartSchema = new Schema({
    product_id: mongoose.Schema.Types.ObjectId,
    product_name: String,
    avatar: String,
    user_id: String,
    batch_number: Number
}, {
    timestamps: true,
    collection: 'cart'
})

const Cart = mongoose.model('Cart', cartSchema)
module.exports = Cart