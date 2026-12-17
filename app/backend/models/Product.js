import mongoose from "mongoose";
const productSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true,
            
        },
        
        imageUrl: {
            type: String,
            default: "",
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            default: "USD",
        },
        category: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            default: "",
        },
        priceRange: { 
             type: String,
             default: "",
        },
        trialOrder: { 
              type: String,
              default: "",
        },
        deliveryTime: { 
              type:String,
              default: "",
        },
        supplyCapacity:{ 
              type:String,
              default: "",
        },
        stock: {
            type: Number,
            default: "",
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);
  const Product = mongoose.models.Product ||mongoose.model ("Product", productSchema ,"shop");

  export default Product;