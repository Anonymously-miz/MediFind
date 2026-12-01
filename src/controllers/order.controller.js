import Order from "../models/order.model.js";
import { generatePickupCode } from "../utils/generatePickupCode.js";
import { calculateTotal } from "../utils/calculateTotal.js";
// import Drug from "../models/drug.model.js";

export const createOrder = async (req, res) => {
    try{
        const { pharmacyId, drugId, quantity, note } = req.body;

        const drug = await Drug.findById(drugId);
        if (!drug){
            return res.status(404).json({message: "Drug not found"});
        }
        const totalPrice = calculateTotal(quantity, drug.price);
        const pickupCode = generatePickupCode();

        const order = await Order.create({
            userId: req.user.id,
            pharmacyId,
            drugId,
            quantity,
            totalPrice,
            pickupCode,
            note
        });

        
        return res.status(201).json({ success: true, order });
    } catch (err){
        return res.status(400).json({success: false, message: error.details[0].message})
    }
};

export const getAllOrders = async (req, res) => {
    try{
        const orders = await Order.find();
        return res.status(200).json({success: true, count: orders.length, orders});
    } catch (err){
        return res.status(400).json({message: error.message});
    }
};

export const getOrderById = async (req, res) => {
    try{
        const { id } = req.params;
        const order = await Order.findById(id);
        if (!order){
            return res.status(400).json({success: false, message: "order not found"});
        }
        return res.status(200).json({success: true, order});
    } catch (err){
        return res.status(400).json({message: err.message});
    };
}

export const updateOrderStatus = async (req, res) => {
    try{
        const { id } = req.params;
        const { status: newStatus } = req.body;

        const order = await Order.findById(id);
        if(!order){
                return res.status(400).json({success: false, message: "order not found"});
            }
        
        const allowedTransitions = {
            pending: ['confirmed', 'cancelled'],
            confirmed: ['ready', 'cancelled'],
            ready: ['picked up', 'cancelled'],
            picked_up: [],
            cancelled: []
        }

        const currentStatus = order.status;
        const allowedNext = allowedTransitions[currentStatus];

        if(!allowedNext.includes(newStatus)){
            return res.status(400).json({success: false, message: `cannot change status from ${currentStatus} to ${newStatus}`});
        }

        order.status = newStatus;
        await order.save();
        return res.status(200).json({success: true, order});
} catch (err){
    return res.status(400).json({message: err.message});
}
}

export const cancelOrder = async (req, res) => {
    try{
        const { id } = req.params;
        const order = await Order.findById(id);

        if (!order){
            return res.status(404).json({success: false, message: "Order not found"});
        }

        if (order.status === "picked_up" || order.status === "cancelled"){
            return res.status(400).json({success: false, message: "Order cannot be cancelled"})
        }
    
        order.status = "cancelled";
        await order.save();
        return res.status(200).json({success: true, message: "Order is cancelled", order})

    } catch (err){
    return res.status(400).json({success: false, message: err.message});
}   

}