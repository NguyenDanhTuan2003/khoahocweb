const {Comment} = require('../models/commentModel')
const ratingcommentbucket = require('../models/rating_commentbuckket')




class commnentController{
    //[GET] /comment/create/:id
    async comment(req,res){
        const {andangnhap} = req.andangnhap
        const id_product = req.params.id
        const user_id = req.user._id
        console.log(user_id,id_product)
        
        
        res.render('products/comment_create',{
            product : {
                product_id : String(id_product),
                user_id : String(user_id),
                andangnhap : andangnhap
            }
        })
    }
    //[GET]//comment/edit/:id
    comment_edit(req,res){
        const {andangnhap} = req.andangnhap
        

        const id_product = req.params.id
        const user_id = req.user._id
        const editid = req.params.editid
        
        
        res.render('products/comment_edit',{
            product : {
                product_id : String(id_product),
                user_id : String(user_id),
                comment_id : String(editid),
                andangnhap : andangnhap
            }
        })
    }
    //[POST]//comments/create
    async commentcreate(req,res){
        try {
            console.log("đã vào try")
            const rating = req.body.rating 
            const content = req.body.content
            const product_id = req.body.product_id
            const user_id = req.body.user_id
            
            const comment = await Comment.create({
                product_id : product_id,
                user_id : user_id,
                rating : rating,
                content : content
            })
            const count = await ratingcommentbucket.findOneAndUpdate({
                product_id : product_id,
                rating_number: rating,
                count: {$lt: 1000} ,

            },{
                $inc : {
                    count: 1
                },
                $push:{
                    comments :{
                        _id: comment._id,
                        product_id: product_id,
                        user_id: user_id,
                        rating: rating,
                        content: content,
                        createdAt: comment.createdAt,
                        updateAt: comment.updateAt
                    }
                }
            },
        {
           returnDocument: 'after'
        })
        console.log(count)
        if(!count){
            const topbukket = await ratingcommentbucket.find({
                product_id : product_id,
                rating_number: rating,
            })
            .sort({page_number: -1})
            .lean()
            if(topbukket.length === 0){
                const newbucket = await ratingcommentbucket.create({
                product_id : product_id,
                rating_number: rating,
                page_number: 1,
                count: 1,
                comments: [{
                    _id: comment._id,
                    product_id: product_id,
                    user_id: user_id,
                    rating: rating,
                    content: content,
                    createdAt: comment.createdAt,
                    updateAt: comment.updateAt
                }]

            })
            }else if(topbukket[0].count >= 1000){
                const newbucket = await ratingcommentbucket.create({
                product_id : product_id,
                rating_number: rating,
                page_number: topbukket[0].page_number + 1,
                count: 1,
                comments: [{
                    _id: comment._id,
                    product_id: product_id,
                    user_id: user_id,
                    rating: rating,
                    content: content,
                    createdAt: comment.createdAt,
                    updateAt: comment.updateAt
                }]

            })
            }
            res.redirect('/product')
            
        }
        } catch (error) {
            console.error(error);
            res.status(500).send("Lỗi hệ thống");
        }
    }
    
    //[PUT]//comments/edit
    async commentedit(req,res){
        try {
            const rating = req.body.rating 
            const content = req.body.content
            const product_id = req.body.product_id
            const user_id = req.body.user_id
            const comment_id = req.body.comment_id
            const updateComment = await Comment.updateOne({
                _id: comment_id,
                product_id: product_id,
                user_id: user_id,
                
            },
            {
                $set: {
                    user_id: user_id,
                    product_id: product_id,
                    rating: rating,
                    content: content,
                    updateAt: new Date()
                }
            }
            )
            console.log(updateComment)
            if(updateComment.matchedCount === 0){
                return res.status(500).send({
                    success: false,
                    message: "không thể tìm thấy comment"
                    
                })

            }
            const deletebukket = await ratingcommentbucket.updateOne({
                product_id: product_id,
                "comments._id": comment_id,
                
            },
            {
                $pull: {
                    comments:{
                        _id: comment_id
                    }
                }
            }
)
            console.log(deletebukket)
            const first = await ratingcommentbucket.find({
                product_id: product_id,
                rating_number: rating,
            }).sort({page_number: -1})
            .lean()
            if(first.length === 0){
                const updatebukket = await ratingcommentbucket.create({
                product_id: product_id,
                rating_number: rating,
                page_number: 1,
                count : 1,
                comments: [{
                    _id: comment_id,
                    product_id: product_id,
                    user_id: user_id,
                    rating: rating,
                    content: content,
                    createdAt: new Date(),
                    updateAt: new Date()
                } ]
            }
            )
        }
            else if((first[0].count >= 1000)){
                const updatebukket = await ratingcommentbucket.create({
                product_id: product_id,
                rating_number: rating,
                page_number: first[0].page_number + 1,
                count : 1,
                comments: [{
                    _id: comment_id,
                    product_id: product_id,
                    user_id: user_id,
                    rating: rating,
                    content: content,
                    createdAt: new Date(),
                    updateAt: new Date()
                } ]
            }
            )
            }
            else{
                const updatebukket = await ratingcommentbucket.updateOne({
                product_id: product_id,
                rating_number: rating,
            },
            {
                $inc : {
                    count: 1
                },
                $push:{
                    comments :[{
                        _id: comment_id,
                        product_id: product_id,
                        user_id: user_id,
                        rating: rating,
                        content: content,
                        createdAt: new Date(),
                        updateAt: new Date()
                    }]
                }
            }
            )
            }
            res.redirect("/product")
            
        } catch (error) {
            console.log(error)
              return res.status(500).json({"message":"Looix noij bo"})
            
        }
    }
    
}
module.exports = new commnentController()