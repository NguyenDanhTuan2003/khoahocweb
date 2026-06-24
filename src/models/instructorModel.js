const mongoose = require('mongoose');
const Schema = mongoose.Schema
const ObjectId = Schema.ObjectId;

const instructorSchema = new Schema({
    name: String,
    email: String,
    phone: String,
    address: String,
    avatar: String,

}, {
    timestamps: true,
    collection: 'instructor'
})
const Instructor = mongoose.model('Instructor', instructorSchema)

module.exports = Instructor