const mongoose = require('mongoose')
const Schema = mongoose.Schema

const permissionSchema = new Schema({
    _id: String,
    description: String,
    slug: String
}, {
    timestamps: true,
    collection: 'permission'
})

const Permission = mongoose.model('Permission', permissionSchema)

module.exports = Permission