const mongoose = require('mongoose');
const Schema = mongoose.Schema

const lessionSchema = new Schema({
    title: String,
    description: String,
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    video_url: String,
    is_preview: {
        type: Boolean,
        default: false
    },
    order: Number

}, {
    timestamps: true,
    collection: 'lession'
})
const Lession = mongoose.model('Lession', lessionSchema)
module.exports = Lession