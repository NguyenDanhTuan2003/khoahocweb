const ProductCache = require('../models/productcacheModel')
const userModel = require('../models/userModel')
const productModel = require('../models/productModel')
const batchModel = require('../models/batchModel')
const cartModel = require('../models/cartModel')
const Order = require('../models/orderModel')
const Enrollment = require('../models/enrollmentModel')
const { updateProductDisplayCache } = require('../services/productCacheService')

class thanhtoanController {
    //[POST] /product/payment/:id //mua khóa học
    async product_detail(req, res, next) {
    try {
        const id_product = req.params.id;
        const batch_number = req.query.batch_number;
        const { _id } = req.user;
        const existingOrder = await Order.findOne({
            user_id: _id,
            "products.product_id": id_product,
            status: { $in: ['pending', 'complete'] }
        });

        if (existingOrder) {
            return res.status(400).json({ message: "Bạn đã sở hữu hoặc đang chờ thanh toán khóa học này!" });
        }
        const existingEnrollment = await Enrollment.findOne({
            user_id: _id,
            product_id: id_product
        });

        if (existingEnrollment) {
            return res.status(400).json({ message: "Bạn đã đăng ký khóa học này rồi!" });
        }
        const productCache = await ProductCache.findOne({ product_id: id_product,batch_number }).lean();
        if (!productCache) {
            await updateProductDisplayCache()
            return res.status(404).json({ message: "Đợt này đã bán hêt hoặc Sản phẩm không tồn tại" });
        }

        const batch = await batchModel.findOneAndUpdate(
            {
                product_id: id_product,
                batch_number: batch_number,
                quantity_remaining: { $gt: 0 }
            },
            { $inc: { quantity_sold: 1, quantity_remaining: -1 } },
            { new: true }
        );

        if (!batch) {
            await updateProductDisplayCache()
            return res.status(400).json({ message: "Sản phẩm đã hết hàng!" });
        }

        await Order.create({
            user_id: _id,
            status: 'pending',
            products: [{
                product_id: id_product,
                batch: batch.batch_number,
                cost_price: batch.costPrice,
                sale_price: batch.salePrice,
                quantity: 1
            }],
            total_amount: batch.salePrice
        });

        res.redirect('/cart');
    } catch (err) {
        next(err);
    }
}

    //[POST] /product/them/:id // thêm vào giỏ hàng
    async cart_them(req, res, next) {
       try {
        const id_product = req.params.id;
        const batch_number = Number(req.query.batch_number);
        const { _id } = req.user;
        const product = await productModel.findById(id_product).lean();
        if (!product) {
            return res.status(400).json({
                success: false,
                message: "Sản phẩm không tồn tại"
            });
        }
        const existingEnrollment = await Enrollment.findOne({
            user_id: _id,
            product_id: id_product
        });
        if (existingEnrollment) {
            return res.status(400).json({ message: "Bạn đã đăng ký khóa học này rồi!" });
        }
        const productCache = await ProductCache.findOne({ product_id: id_product, batch_number }).lean();
        if (!productCache) {
            return res.status(404).json({
                success: false,
                message: "đợt này đã hết hàng hoặc sản phẩm k tồn tại vui lòng ra trang sản phẩm để cập nhật giá"
            });
        }
        const existingItem = await cartModel.findOne({
            product_id: id_product,
            user_id: _id
        });

        if (existingItem) {
            return res.status(400).json({
                success: false,
                message: "Sản phẩm đã có trong giỏ hàng"
            });
        }
        await cartModel.create({
            user_id: _id,
            product_id: id_product,
            product_name: product.title,
            avatar: product.thumbnail,
            batch_number: productCache.batch_number
        });

        res.redirect('/cart');

    } catch (err) {
        console.error('Lỗi giỏ hàng:', err);
        res.status(500).json({
            success: false,
            message: "Có lỗi xảy ra khi thêm giỏ hàng"
        });
    }

    }
    //[GET] /cart
    async cart(req, res, next) {
        try {
            const { _id } = req.user;
            const cartItems = await cartModel.find({ user_id: _id }).lean();
            
            const result = await Promise.all(cartItems.map(async (item) => {
                const batch = await batchModel.findOne({
                    product_id: item.product_id,
                    batch_number: item.batch_number,
                }).lean();

                if (!batch || batch.quantity_remaining <= 0) {
                    await cartModel.deleteOne({ _id: item._id });
                    return null;
                }

                return {
                    ...item,
                    sale_price: batch.salePrice,
                    quantity_remaining: batch.quantity_remaining
                };
            }));

            const finalCart = result.filter(item => item !== null);
            res.render('thanhtoan/cart', { cart: finalCart });
        } catch (err) {
            next(err);
        }
    }
    //[GET] /order-success
    async orderSuccess(req, res, next) {
        try {
            res.render('thanhtoan/order-success');
        } catch (err) {
            next(err);
        }
    }
    //[POST] /cart/create-order
    async createOrder(req, res) {
        try {
            const { selectedItems } = req.body; 
            const { _id } = req.user;
            
            const productsToOrder = [];
            let total = 0;
        for (const item of selectedItems) {
            const batch = await batchModel.findOne({ 
                product_id: item.product_id, 
                batch_number: item.batch_number 
            });

            if (batch) {
                productsToOrder.push({
                    product_id: item.product_id,
                    batch: item.batch_number,
                    cost_price: batch.costPrice, 
                    sale_price: batch.salePrice,
                    quantity: 1
                });
                total += batch.salePrice;
            }
        }

        await Order.create({
            user_id: _id,
            status: 'pending',
            products: productsToOrder,
            total_amount: total
        });
        res.status(200).json({ 
            success: true, 
            message: "Đặt hàng thành công!" 
        });

        const productIds = selectedItems.map(item => item.product_id);
        await cartModel.deleteMany({ user_id: _id, product_id: { $in: productIds } });
    } catch (err) {
        res.status(500).json({ message: "Lỗi tạo đơn" });
    }

}
//[DELETE] /cart/delete/:id
async cart_delete(req, res) {
    try {
        const { id } = req.params;
        await cartModel.deleteOne({ _id: id });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false });
    }
}
    
}
module.exports = new thanhtoanController()