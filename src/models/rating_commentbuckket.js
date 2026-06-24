const mongoose = require('mongoose')
const Schema = mongoose.Schema
const {commentSchema} = require('./commentModel')

const rating_commentbuckketSchema = new Schema({
    
    product_id: { type: mongoose.Schema.Types.ObjectId, required: true },
    
    page_number: { type: Number, required: true, default: 1 }, 
    count: { type: Number, required: true, default: 0 }, 
    rating_number: {
        type: Number,
        require: true,
        enum: [1,2,3,4,5]
    },
    comments: [commentSchema] 
}
, {
    collection: 'commentbucket',
    timestamps: true
})
rating_commentbuckketSchema.index(
    { product_id: 1, page_number: 1, rating_number: 1}, 
    {  background: true, name: "bukketindex_1" }
)
rating_commentbuckketSchema.index(
    {  "comments._id": 1},
    { background: true, name: "bukketindex_2" }
)

const CommentRatingBucket = mongoose.model('CommentRatingBucket', rating_commentbuckketSchema)
module.exports = CommentRatingBucket