import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true

        },
        password: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: String,
            enum: [ "cust5omer", "admin"],
            default: "customer"
        }
    },
    { timestamps: true }
)
//export default mongoose.model("User" , userSchema);
const User = mongoose.models.User ||mongoose.model ("User", userSchema , "users");

  export default User;
