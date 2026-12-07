import Order from "../models/order.model.js";
import Pharmacy from "../models/pharmacy.model.js";
import Medication from "../models/medication.model.js";
import {
  validateCreateOrder,
  validateUpdateStatus,
} from "../validation/order.validation.js";
import { generatePickupCode } from "../utils/generatePickupCode.js";
import { calculateTotal } from "../utils/calculateTotal.js";

// Helper: new MVP success envelope
const sendSuccess = (res, statusCode, data, requestId) => {
  return res.status(statusCode).json({
    status: "success",
    data,
    meta: {
      timestamp: new Date().toISOString(),
      requestId: requestId || `req_${Date.now()}`,
    },
  });
};

// Helper: new MVP error envelope
const sendError = (res, statusCode, type, message, details = []) => {
  return res.status(statusCode).json({
    status: "error",
    error: { code: statusCode, type, message, details },
  });
};

// Status transition table — UNCHANGED from old spec
const allowedTransitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["ready", "cancelled"],
  ready: ["picked_up", "cancelled"],
  picked_up: [], // final
  cancelled: [], // final
};

// POST /v1/orders — PATIENT only
export const createOrder = async (req, res) => {
  try {
    // 1. Validate — block totalPrice, pickupCode, status, patientId
    const { error } = validateCreateOrder(req.body);
    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join("."),
        issue: d.message,
      }));
      return sendError(res, 400, "VALIDATION_ERROR", "Invalid order data", details);
    }

    const { prescriptionId, pharmacyId, deliveryAddressId, items, note } = req.body;

    // 2. Check pharmacy exists
    const pharmacy = await Pharmacy.findById(pharmacyId);
    if (!pharmacy) {
      return sendError(res, 404, "NOT_FOUND", "Pharmacy not found");
    }

    // 3. For each item, lookup Medication to get real price
    const itemsWithPrices = [];
    for (const item of items) {
      const medication = await Medication.findById(item.medicationId);
      if (!medication) {
        return sendError(res, 404, "NOT_FOUND", `Medication not found: ${item.medicationId}`);
      }
      // Optional: check medication belongs to this pharmacy
      if (medication.pharmacyId.toString() !== pharmacyId) {
        return sendError(res, 400, "VALIDATION_ERROR", `Medication ${item.medicationId} does not belong to this pharmacy`);
      }
      itemsWithPrices.push({ quantity: item.quantity, price: medication.price });
    }

    // 4. Calculate total
    const totalPrice = calculateTotal(itemsWithPrices);

    // 5. Generate pickup code
    const pickupCode = generatePickupCode();

    // 6. Save — patientId from login, NOT from body
    const order = await Order.create({
      prescriptionId,
      patientId: req.user.id, // From Person 1 protect middleware
      pharmacyId,
      deliveryAddressId,
      items,
      totalPrice,
      pickupCode,
      note,
      // status defaults to "pending"
    });

    // 7. Return new envelope
    return sendSuccess(res, 201, { order });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, "INTERNAL_ERROR", "Something went wrong creating order");
  }
};

// GET /v1/orders — PATIENT sees own, PHARMACY sees its own, ADMIN sees all
export const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = {};

    if (req.user.role === "PATIENT") {
      filter.patientId = req.user.id;
    }
    if (req.user.role === "PHARMACY") {
      // Pharmacy needs its pharmacyId — for MVP, we filter by pharmacyId if sent
      // In full integration, Person 1/3 will give pharmacyId from user profile
      if (req.query.pharmacyId) filter.pharmacyId = req.query.pharmacyId;
    }
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Order.countDocuments(filter);

    return sendSuccess(res, 200, {
      orders,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, "INTERNAL_ERROR", "Something went wrong fetching orders");
  }
};

// GET /v1/orders/:id
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return sendError(res, 404, "NOT_FOUND", "Order not found");
    }

    // Ownership check: PATIENT can only see own order
    if (req.user.role === "PATIENT" && order.patientId.toString() !== req.user.id) {
      return sendError(res, 403, "FORBIDDEN", "You do not have permission to view this order");
    }

    return sendSuccess(res, 200, { order });
  } catch (err) {
    // Invalid ObjectId format, e.g. "123" → CastError
    if (err.name === "CastError") {
      return sendError(res, 404, "NOT_FOUND", "Order not found");
    }
    console.error(err);
    return sendError(res, 500, "INTERNAL_ERROR", "Something went wrong fetching order");
  }
};

// PATCH /v1/orders/:id/status — PHARMACY only
export const updateOrderStatus = async (req, res) => {
  try {
    const { error } = validateUpdateStatus(req.body);
    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join("."),
        issue: d.message,
      }));
      return sendError(res, 400, "VALIDATION_ERROR", "Invalid status", details);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return sendError(res, 404, "NOT_FOUND", "Order not found");
    }

    const currentStatus = order.status;
    const newStatus = req.body.status;

    // Check transition table
    if (!allowedTransitions[currentStatus].includes(newStatus)) {
      return sendError(
        res,
        400,
        "VALIDATION_ERROR",
        `Cannot change status from ${currentStatus} to ${newStatus}`
      );
    }

    order.status = newStatus;
    await order.save();

    return sendSuccess(res, 200, { order });
  } catch (err) {
    if (err.name === "CastError") {
      return sendError(res, 404, "NOT_FOUND", "Order not found");
    }
    console.error(err);
    return sendError(res, 500, "INTERNAL_ERROR", "Something went wrong updating order");
  }
};

// PATCH /v1/orders/:id/cancel — PATIENT or PHARMACY
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return sendError(res, 404, "NOT_FOUND", "Order not found");
    }

    // Ownership: PATIENT can only cancel own order
    if (req.user.role === "PATIENT" && order.patientId.toString() !== req.user.id) {
      return sendError(res, 403, "FORBIDDEN", "You do not have permission to cancel this order");
    }

    // Final states cannot be cancelled
    if (order.status === "picked_up" || order.status === "cancelled") {
      return sendError(res, 400, "VALIDATION_ERROR", `Order cannot be cancelled when status is ${order.status}`);
    }

    order.status = "cancelled";
    await order.save();

    return sendSuccess(res, 200, { order });
  } catch (err) {
    if (err.name === "CastError") {
      return sendError(res, 404, "NOT_FOUND", "Order not found");
    }
    console.error(err);
    return sendError(res, 500, "INTERNAL_ERROR", "Something went wrong cancelling order");
  }
};