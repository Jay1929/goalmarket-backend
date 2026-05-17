import mongoose, {Schema} from 'mongoose';
import { ProductSizeType } from '../libs/enums/product.enum';
import { ProductCollection } from '../libs/enums/product.enum';
import { ProductStatus } from '../libs/enums/product.enum';

const productSchema = new Schema ({

    productStatus: {
        type: String,
        enum: ProductStatus,
        default: ProductStatus.PAUSE,
    },
    
    productCollection: {
        type: String,
        enum: ProductCollection,
        required: true,
    },
    
    productName: {
        type: String,
        required: true,
    },

    productPrice: {
        type: Number,
        required: true,
    },
    
    productLeftCount: {
        type: Number,
        required: true,
    },

    productSizeType: {
        type: String,
        enum: ProductSizeType,
        default: ProductSizeType.NONE,
    },
    productSizes: {
        type: [String],
        default: [],
    },

    productDesc: {
        type: String,     
    },
    productImages: {
        type: [String],
        default: [],
    },

    productViews: {
        type: Number,
        default: 0,
    },
}, 
{ timestamps: true} //createdAt & updatedAt
);
productSchema.index(
    {productName: 1},
    {unique: true}
);
export default mongoose.model('Product', productSchema);
