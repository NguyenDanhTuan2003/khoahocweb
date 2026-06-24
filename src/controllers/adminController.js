const orderModel = require('../models/orderModel')
const Enrollment = require('../models/enrollmentModel')

class adminController{
    // [GET] /admin/orders
    showPending = async (req, res) => {
        try {
            const {andangnhap} = req.andangnhap
            const pendingOrders = await orderModel.find({ status: 'pending' })
                .populate('user_id', 'username email') 
                .populate('products.product_id', 'title') 
                .sort({ createdAt: -1 })
                .lean()

            res.render('admin/orders', { 
                orders: pendingOrders ,
                andangnhap
            });
        } catch (error) {
            res.status(500).send('Lỗi hệ thống: ' + error.message);
        }
    };

    // [POST] /admin/orders/:id
    completeOrder = async (req, res) => {
        try {
        const { id } = req.params;

       
        const order = await orderModel.findByIdAndUpdate(
            id, 
            { status: 'complete' },
            { returnDocument: 'after' } 
        ).populate('products.product_id', 'title'); 

        if (!order) return res.status(404).send('Không tìm thấy đơn hàng');

        const enrollmentData = order.products.map(item => ({
            user_id: order.user_id,
            product_id: item.product_id._id,
            product_name: item.product_id.title,
            batch_number: item.batch,
            status: 'complete',
            order_id: id 
        }));


        await Enrollment.insertMany(enrollmentData);
        
        res.redirect('/admin/orders');
    } catch (error) {
        console.error("Lỗi:", error);
        res.status(500).send('Lỗi cập nhật: ' + error.message);
    }
}
}
   
module.exports = new adminController()