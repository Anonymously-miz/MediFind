import express from "express";
import {
  createPharmacy,
  getAllPharmacies,
  getPharmacyById,
  updatePharmacy,
  deletePharmacy,
} from "../controllers/pharmacy.controller.js";
import {
  createPharmacySchema,
  updatePharmacySchema,
  validate,
} from "../validation/pharmacy.validation.js";

const router = express.Router();

router.post("/", validate(createPharmacySchema), createPharmacy);
router.get("/", getAllPharmacies);
router.get("/:id", getPharmacyById);
router.put("/:id", validate(updatePharmacySchema), updatePharmacy);
router.delete("/:id", deletePharmacy);

export default router;
