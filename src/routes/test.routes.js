import { Router } from "express";
import { validateCreateOrder, validateUpdateOrderStatus } from "../validation/order.validation.js";

const router = Router();

// test create validation
router.post("/test-create", validateCreateOrder, (req, res) => {
    res.json({success: true, message: "validation passed. Your order has been created"})
});

// test update status validation
router.patch("/status", validateUpdateOrderStatus, (req, res) => {
    res.json({success: true, message: "Status has been updated"})
});

export default router;