// TEMPORARY - for local testing only, do NOT push this to main
import Router from "express";
import { validateCreateOrder } from "../src/validation/order.validation.js";
import { validateUpdateOrderStatus } from "../src/validation/order.validation.js";
import { createOrder, getAllOrders, getOrderById, updateOrderStatus, cancelOrder } from "../src/controllers/order.controller.js";
import { get } from "mongoose";

const router = Router();

router.post("/test-create-order", validateCreateOrder, (req, res) => {
  const fakeOrder = {
    _id: "123",
    pharmacyId: req.body.pharmacyId,
    drugId: req.body.drugId,
    quantity: req.body.quantity,
    note: req.body.note,
    status: "pending",
    createdAt: new Date()
  };

  res.status(201).json({
    success: true,
    message: "Order would be created - DB not connected yet",
    data: fakeOrder
  });
});

export default router;