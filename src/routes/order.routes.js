import Router from "express";
import { validateCreateOrder } from "../validation/order.validation.js";
import { validateUpdateOrderStatus } from "../validation/order.validation.js";
import { createOrder, getAllOrders, getOrderById, updateOrderStatus, cancelOrder } from "../controllers/order.controller.js";
import { get } from "mongoose";

const router = Router();

router.post("/", validateCreateOrder, createOrder);
router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', validateUpdateOrderStatus, updateOrderStatus);
router.patch('/:id/cancel', cancelOrder);

export default router;




