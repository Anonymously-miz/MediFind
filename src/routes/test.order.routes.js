// TEMPORARY - for local testing only, do NOT push this to main
import Router from "express";
import { validateCreateOrder } from "../validation/order.validation.js";
import { generatePickupCode } from "../utils/generatePickupCode.js";


const router = Router();

router.post("/test-create-order", validateCreateOrder, (req, res) => {
  const fakeDrugPrice = 2500 
  const fakeTotalPrice = req.body.quantity * fakeDrugPrice;
  const pickupCode = generatePickupCode();
  const fakeOrder = {
    _id: "123",
    pharmacyId: req.body.pharmacyId,
    drugId: req.body.drugId,
    quantity: req.body.quantity,
    fakeTotalPrice,
    pickupCode,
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