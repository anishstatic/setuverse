import mongoose from "mongoose"
const paymentSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    plan:{
        type:String,
        enum:["pro","team"],
        required:true,
    },
    credits:{
        type:Number,
        required:true,
        min:1,
    },
    amount:{
        type:Number,
        required:true,
        min:1,
    },
    currency:{
        type:String,
        default:"INR",
    },
    razorpayOrderId:{
        type:String,
        required:null,
        unique:true,
    },
    razorpayPaymentId:{
        type:String,
        default:null,
    },
    status:{
        type:String,
        enum:["created","paid","failed"],
        default:"created",
    }
},{timestamps:true})

const payment = mongoose.model("payment",paymentSchema)
export default payment