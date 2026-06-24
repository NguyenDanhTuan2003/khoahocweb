const jwt = require('jsonwebtoken')
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YTI3YzE0NzE3N2YzOTI2OTc1ZTE1NDEiLCJpYXQiOjE3ODExNTI2ODAsImV4cCI6MTc4MTc1NzQ4MH0.FujUWGIVaFIY5bb0Q0oeC4TdKHRTkWlRjmg6R0KkFjQ'
const abc = jwt.verify(token, 'Tuan1234567')
console.log(abc)