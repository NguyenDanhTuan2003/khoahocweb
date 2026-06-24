const mongoose = require('mongoose')
const Schema = mongoose.Schema

const commentSchema = new Schema({
    user_id: mongoose.Schema.Types.ObjectId,
    product_id: mongoose.Schema.Types.ObjectId,
    content: String,
    rating: Number,

}, {
    collection: 'comment',
    timestamps: true
})

commentSchema.index({ user_id: 1,product_id: 1 }, { background: true,name: "commentindex"});
const Comment = mongoose.model('Comment', commentSchema)

module.exports = {
    Comment,
    commentSchema
}