import { Router } from "express";
import order from "../models/order.model.js";

const router = Router();

router.post("/test-model", async(req,res) =>{
    try{
        const Order = await order.create({
            userId: "674a1b2c3d4e5f6a7b8c9d01",
            pharmacyId: "674a1b2c3d4e5f6a7b8c9d02",
            drugId: "674a1b2c3d4e5f6a7b8c9d03",
            quantity: 2,
            totalPrice: 50000,
            pickupCode: "MF-1234",
            note: "Test order"
        });
        res.json({success: true, Order})
    }
    catch (error){
        res.status(400).json({success: false, message: error.message});
    }
});

export default router;
