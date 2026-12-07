import express from "express";
import {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} from "../controllers/order.controller.js";
// Person 1 will provide these — for now import from their file
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// POST /v1/orders — PATIENT only
router.post("/", protect, authorize("PATIENT"), createOrder);

// GET /v1/orders — PATIENT, PHARMACY, ADMIN
router.get("/", protect, authorize("PATIENT", "PHARMACY", "ADMIN"), getAllOrders);

// GET /v1/orders/:id — PATIENT, PHARMACY, ADMIN
router.get("/:id", protect, authorize("PATIENT", "PHARMACY", "ADMIN"), getOrderById);

// PATCH /v1/orders/:id/status — PHARMACY only
router.patch("/:id/status", protect, authorize("PHARMACY"), updateOrderStatus);

// PATCH /v1/orders/:id/cancel — PATIENT or PHARMACY
router.patch("/:id/cancel", protect, authorize("PATIENT", "PHARMACY"), cancelOrder);

export default router;