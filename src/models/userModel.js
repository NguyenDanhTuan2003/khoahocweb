const mongoose = require('mongoose');
const Schema = mongoose.Schema

const userSchema = new Schema({
    username: String,
    password: String,
    role_id: String,
    email: String,


}, {
    timestamps: true,
    collection: 'user'

})
const User = mongoose.model('User', userSchema)

module.exports = User