const Product = require('../models/productModel');
const Batch = require('../models/batchModel');
const ProductDisplayCache = require('../models/productcacheModel');
const Instructor = require('../models/instructorModel');

async function updateProductDisplayCache() {
    try {
        console.log('--- Hệ thống bắt đầu tính toán lại bảng tạm hiển thị... ---');

        const activeBatches = await Batch.aggregate([
            {
                $match: {
                    quantity_remaining: { $gt: 0 }
                }
            },
            {
                $sort: {
                    createdAt: 1
                }
            },
            {
                $group: {
                    _id: "$product_id",
                    current_price: { $first: "$salePrice" },
                    batch_number: { $first: "$batch_number" }
                }
            },
            {
                $sort: {
                    current_price: 1
                }
            }
        ]);

        if (activeBatches.length === 0) {
            console.log('Kho hàng trống hoặc tất cả các đợt đều hết hàng!');
            await ProductDisplayCache.deleteMany({});
            return;
        }

        const lowTier = [];
        const midTier = [];
        const highTier = [];

        const totalProducts = activeBatches.length;
        const tierSize = Math.ceil(totalProducts / 3);

        const productIds = activeBatches.map(item => item._id);

        const allProducts = await Product.find({
            _id: { $in: productIds }
        }).lean();

        const allInstructors = await Instructor.find({}).lean();

        const productMap = new Map(
            allProducts.map(product => [
                product._id.toString(),
                product
            ])
        );

        const instructorMap = new Map(
            allInstructors.map(instructor => [
                instructor._id.toString(),
                instructor
            ])
        );

        for (let i = 0; i < totalProducts; i++) {
            const batch = activeBatches[i];

            const prodInfo = productMap.get(
                batch._id.toString()
            );

            if (!prodInfo) continue;

            let instructorName = 'Chưa cập nhật';
            let instructorAvatar = 'default-avatar.png';

            if (prodInfo.instructor_id) {
                const instructor = instructorMap.get(
                    prodInfo.instructor_id.toString()
                );

                if (instructor) {
                    instructorName =
                        instructor.name || 'Chưa cập nhật';

                    instructorAvatar =
                        instructor.avatar || 'default-avatar.png';
                }
            }

            const productData = {
                product_id: batch._id,
                title: prodInfo.title || 'Khóa học chưa có tên',
                description:
                    prodInfo.description || 'Chưa có mô tả ngắn...',
                thumbnail:
                    prodInfo.thumbnail || 'default-thumbnail.png',

                instructor_id:
                    prodInfo.instructor_id || null,

                instructor_name: instructorName,
                instructor_avatar: instructorAvatar,

                current_price: batch.current_price,
                batch_number: batch.batch_number
            };

            if (i < tierSize) {
                productData.price_tier = 1;
                lowTier.push(productData);
            } else if (i < tierSize * 2) {
                productData.price_tier = 2;
                midTier.push(productData);
            } else {
                productData.price_tier = 3;
                highTier.push(productData);
            }
        }

        const Mang_Xep_Hang = [];

        const CLUSTER_SIZE = 4;

        let lowIdx = 0;
        let midIdx = 0;
        let highIdx = 0;

        while (
            lowIdx < lowTier.length ||
            midIdx < midTier.length ||
            highIdx < highTier.length
        ) {
            for (let i = 0; i < CLUSTER_SIZE; i++) {
                if (lowIdx < lowTier.length) {
                    Mang_Xep_Hang.push(lowTier[lowIdx]);
                    lowIdx++;
                }
            }

            for (let i = 0; i < CLUSTER_SIZE; i++) {
                if (midIdx < midTier.length) {
                    Mang_Xep_Hang.push(midTier[midIdx]);
                    midIdx++;
                }
            }

            for (let i = 0; i < CLUSTER_SIZE; i++) {
                if (highIdx < highTier.length) {
                    Mang_Xep_Hang.push(highTier[highIdx]);
                    highIdx++;
                }
            }
        }

        const finalCacheDocuments = Mang_Xep_Hang.map(
            (item, index) => ({
                ...item,
                vi_tri_hien_thi: index + 1
            })
        );

        await ProductDisplayCache.deleteMany({});

        if (finalCacheDocuments.length > 0) {
            await ProductDisplayCache.insertMany(
                finalCacheDocuments
            );
        }

        console.log(
            '--- [THÀNH CÔNG] Bảng tạm đã cập nhật ---'
        );
    } catch (error) {
        console.error(
            'Lỗi khi tính toán cập nhật Cache:',
            error
        );
    }
}

module.exports = {
    updateProductDisplayCache
};