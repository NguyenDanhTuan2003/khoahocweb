const mongoose = require("mongoose")
const Schema = mongoose.Schema

const RoleSchema = new Schema({
    _id: String,
    name: String,
    permission_id: [
        {
            type: String
        }
    ]
}, {
    timestamps: true,
    collection: 'role'
})
const Role = mongoose.model('Role', RoleSchema)
module.exports = Role