const mongoose = require('mongoose')
const Schema = mongoose.Schema
const ObjectId = Schema.ObjectId
const tokenSchema = new Schema({
    user_id: ObjectId,
    refreshtoken: String,
    expiresAt: {
        type: Date,
        require: true,
        index: { expireAfterSeconds: 0 }
    }

},
    {
        timestamps: true,
        collection: 'token'
    }
)
const Token = mongoose.model('Token', tokenSchema)
module.exports = Token