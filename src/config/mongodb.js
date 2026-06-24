const mongoose = require('mongoose');

async function connect() {
    try {
        await mongoose.connect('mongodb://localhost:27017/web_ban_khoa_hoc')

        console.log("connect successful")
    }
    catch (error) {
        console.log("connect fail")
    }

}

module.exports = connect