import express from "express";
import * as medicationController from "../controllers/medication.controller.js";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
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
  authenticate,
  authorize("PHARMACY"),
  validate(createMedicationSchema),
  medicationController.createMedication,
);

// GET /v1/medications
// PUBLIC
router.get("/", medicationController.getMedications);

// GET /v1/medications/:id
// BEARER
router.get("/:id", authenticate, medicationController.getMedicationById);

// PATCH /v1/medications/:id
// PHARMACY
router.patch(
  "/:id",
  authenticate,
  authorize("PHARMACY"),
  validate(updateMedicationSchema),
  medicationController.updateMedication,
);

// DELETE /v1/medications/:id
// PHARMACY
router.delete(
  "/:id",
  authenticate,
  authorize("PHARMACY"),
  medicationController.deleteMedication,
);

export default router;
