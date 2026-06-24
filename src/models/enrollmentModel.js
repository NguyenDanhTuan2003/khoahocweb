const mongoose = require('mongoose')
const Schema = mongoose.Schema

const enrollmentSchema = new Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true

    },
    product_name: String,
    status: {
        type: String,
        enum: ['is_waiting', 'refunded', 'complete'],
    },
    batch_number: Number,
    order_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true 
    }


})
const Enrollment = mongoose.model('Enrollment', enrollmentSchema)
module.exports = Enrollment