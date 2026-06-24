const enrollModel = require('../models/enrollmentModel')
const ProductDisplayCache = require('../models/productcacheModel');
const instructorModel = require('../models/instructorModel');
const { Comment } = require('../models/commentModel');
const Lession = require('../models/lessionModel');
const Enrollment = require('../models/enrollmentModel');



class productController {
    //[GET] /product
    show = async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = 12;


            const products = await ProductDisplayCache.find({})
                .sort({ vi_tri_hien_thi: 1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            const totalProducts = await ProductDisplayCache.countDocuments({});
            const totalPages = Math.ceil(totalProducts / limit);

            const paginationArray = [];
            for (let i = 1; i <= totalPages; i++) {
                paginationArray.push({
                    number: i,
                    isActive: i === page,
                    searchUrl: `/product?page=${i}`
                });
            }

            res.render('home', {
                products: products,
                pagination: paginationArray,
                currentPage: page,
                hasPrevious: page > 1,
                hasNext: page < totalPages,
                prevPage: `/product?page=${page - 1}`,
                nextPage: `/product?page=${page + 1}`
            });
        } catch (error) {
            console.error('Lỗi khi render trang chủ khóa học:', error);
            res.status(500).send('Lỗi Server Hệ Thống.');
        }
    };
    // [GET] /product/search

    search = async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = 12;

            const searchKeyword = req.query.s || '';

            let timkiem = {};
            if (searchKeyword) {
                timkiem = {
                    $or: [
                        { title: { $regex: searchKeyword, $options: 'i' } },
                        { instructor_name: { $regex: searchKeyword, $options: 'i' } }
                    ]
                };
            }


            const totalProducts = await ProductDisplayCache.countDocuments(timkiem);
            const totalPages = Math.ceil(totalProducts / limit);


            const products = await ProductDisplayCache.find(timkiem)
                .sort({ vi_tri_hien_thi: 1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            const paginationArray = [];
            for (let i = 1; i <= totalPages; i++) {
                paginationArray.push({
                    number: i,
                    isActive: i === page,
                    searchUrl: `?page=${i}&s=${encodeURIComponent(searchKeyword)}`
                });
            }

            res.render('home', {
                title: 'Hệ Thống Khóa Học Tuan education',
                products: products,
                pagination: paginationArray,
                searchKeyword: searchKeyword,
                currentPage: page,
                hasPrevious: page > 1,
                hasNext: page < totalPages,
                prevPage: `?page=${page - 1}&s=${encodeURIComponent(searchKeyword)}`,
                nextPage: `?page=${page + 1}&s=${encodeURIComponent(searchKeyword)}`
            });

        } catch (error) {
            console.error('Lỗi khi tìm kiếm:', error);
            res.status(500).send('Lỗi Server.');
        }
    }
    //[GET] /product/:id
    async showbyid(req, res) {
        try {
            const idproduct = req.params.id;
            const batch_number = req.query.batch_number;
            const [product, lessons, comments] = await Promise.all([
                ProductDisplayCache.findOne({ product_id: idproduct,batch_number:batch_number }).lean(),
                Lession.find({ product_id: idproduct }).sort({ order: 1 }).lean(),
                Comment.find({ product_id: idproduct }).sort({ createdAt: -1 }).lean()
            ]);
            console.log(comments)

            if (!product) return res.status(404).send('Sản phẩm không tồn tại');

            const instructor = await instructorModel.findById(product.instructor_id).lean();

            res.render('products/product_detail', {
                product,
                instructor,
                lessons,
                comments,
                idproduct
            });
        } catch (error) {
            console.error('Lỗi server:', error);
            res.status(500).send('Lỗi Server.');
        }
    }
    //[GET] /mycourse
    async mycourse(req, res) {
        console.log("start mycourse")
        try {
            console.log("start try")
            const { _id } = req.user
            const enrollments = await enrollModel.find({
                user_id: _id
            })
            .populate('product_id','thumbnail')
            .lean()
            const comment = await Comment.find({user_id :_id})
            console.log("comment ",comment)

            const result = enrollments.map((item)=>{
                console.log("vao day roi") 
                const commentitem = comment.find(comment=>String(comment.product_id)=== String(item.product_id._id))
                
                return{
                    ...item,
                    hasReviewed: !!commentitem,
                    comment_id: commentitem?commentitem._id:null
                }

            })
            res.render('thanhtoan/mycourse',{result})
        }
        catch (err) {
            console.error('Lỗi khi render trang khóa học của tôi:', err);
            res.status(500).send('Lỗi Server.');
        }
    }


}


module.exports = new productController()