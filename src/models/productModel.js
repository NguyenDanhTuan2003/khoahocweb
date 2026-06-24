const mongoose = require('mongoose');
const Schema = mongoose.Schema


const ProductSchema = new Schema({
    title: String,
    description: String,
    instructor_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Instructor',
        required: true
    },

    thumbnail: String
}, {
    timestamps: true,
    collection: 'product'

})
const Product = mongoose.model('Product', ProductSchema);

module.exports = Product

