// src/routes/medication.routes.js
// Person 2 ONLY
import express from "express";
//import auth from "../middleware/auth.js";
//import requireRole from "../middleware/role.js";
import {
  createMedication,
  listMedications,
  getMedication,
  updateMedication,
  deleteMedication,
} from "../controllers/medication.controller.js";

const router = express.Router();

router.post("/", createMedication);
router.get("/", listMedications);
router.get("/:id", getMedication);
router.patch("/:id", updateMedication);
router.delete("/:id", deleteMedication);

export default router;
