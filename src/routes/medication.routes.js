import express from "express";
import * as medicationController from "../controllers/medication.controller.js";
import {protect, authorize} from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";

import {
  createMedicationSchema,
  updateMedicationSchema,
} from "../validation/medication.validation.js";

const router = express.Router();

// POST /v1/medications
// PHARMACY
router.post(
  "/",
  protect,
  authorize("PHARMACY"),
  validate(createMedicationSchema),
  medicationController.createMedication,
);

// GET /v1/medications
// PUBLIC
router.get("/", medicationController.getMedications);

// GET /v1/medications/:id
// BEARER
router.get("/:id", protect, medicationController.getMedicationById);

// PATCH /v1/medications/:id
// PHARMACY
router.patch(
  "/:id",
  protect,
  authorize("PHARMACY"),
  validate(updateMedicationSchema),
  medicationController.updateMedication,
);

// DELETE /v1/medications/:id
// PHARMACY
router.delete(
  "/:id",
  protect,
  authorize("PHARMACY"),
  medicationController.deleteMedication,
);

export default router;
