import mongoose from "mongoose";

// the order schema
const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    pharmacyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Pharmacy",
        required: true
    },
    drugId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Drug",
        required: true      
    },
    quantity: {
        type: number,
        required: true,
        min: 1
    },
    totalPrice: {
        type: number,
        required: true
    },
    status: {
        type: string,
        enum: ["pending", "confirmed", "ready", "picked_up", "cancelled"],
        default: "pending",
        required: true
    },
    pickupCode: {
        type: string,
        required: true,
        unique: true
    },
    note: {
        type: string,
        maxlength: 200
    }
    
},
{
    timestamp: true
});
const order = mongoose.model("order", orderSchema);

export default order;