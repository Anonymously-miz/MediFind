// src/controllers/medication.controller.js
// Person 2 ONLY
import Medication from "../models/Medication.js";
import Pharmacy from "../models/pharmacy.model.js";
import { success, fail } from "../utils/response.js";

// Helper: Only the pharmacy wey create am fit update/delete am
async function checkOwner(pharmacyId, user) {
  const pharmacy = await Pharmacy.findById(pharmacyId);
  if (!pharmacy) return null;
  if (!pharmacy.ownerId || !user) return pharmacy;
  if (pharmacy.ownerId.toString() !== user._id && user.role !== "admin") {

  }
}

// POST /v1/medications - PHARMACY only
export async function createMedication(req, res) {
  const { name, price, stock, pharmacyId, description } = req.body;
  const details = [];
  if (!name) details.push({ field: "name", issue: "Name is required." });
  if (price == null || typeof price !== "number" || price < 0) details.push({ field: "price", issue: "Price must be number >= 0." });
  if (!Number.isInteger(stock) || stock < 0) details.push({ field: "stock", issue: "Stock must be int >= 0." });
  if (!pharmacyId) details.push({ field: "pharmacyId", issue: "pharmacyId is required." });
  if (description && description.length > 500) details.push({ field: "description", issue: "Description max 500 characters." });
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Validation failed", details);

  const ownerCheck = await checkOwner(pharmacyId, req.user);
  if (!ownerCheck) return fail(res, 404, "NOT_FOUND", "Pharmacy not found");
  if (ownerCheck === "forbidden") return fail(res, 403, "FORBIDDEN", "You do not have permission for this action");

  const medication = await Medication.create({ name, price, stock, pharmacyId, description: description || "" });
  return success(res, { medication }, 201);
}

// GET /v1/medications?name=&pharmacyId=&page=&limit=
export async function listMedications(req, res) {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const filter = {};
  if (req.query.pharmacyId) filter.pharmacyId = req.query.pharmacyId;
  if (req.query.name) filter.name = new RegExp(req.query.name, "i");

  const total = await Medication.countDocuments(filter);
  const results = await Medication.find(filter).skip((page - 1) * limit).limit(limit);
  return success(res, { results, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}

// GET /v1/medications/{id}
export async function getMedication(req, res) {
  const med = await Medication.findById(req.params.id);
  if (!med) return fail(res, 404, "NOT_FOUND", "Medication not found");
  return success(res, { medication: med });
}

// PATCH /v1/medications/{id} - PHARMACY, owner only
export async function updateMedication(req, res) {
  const med = await Medication.findById(req.params.id);
  if (!med) return fail(res, 404, "NOT_FOUND", "Medication not found");
  const ownerCheck = await checkOwner(med.pharmacyId, req.user);
  if (ownerCheck === "forbidden") return fail(res, 403, "FORBIDDEN", "You do not have permission for this action");

  const allowed = ["name", "price", "stock", "description"];
  for (const key of allowed) if (req.body[key] !== undefined) med[key] = req.body[key];
  await med.save();
  return success(res, { medication: med });
}

// DELETE /v1/medications/{id} - PHARMACY, owner only
export async function deleteMedication(req, res) {
  const med = await Medication.findById(req.params.id);
  if (!med) return fail(res, 404, "NOT_FOUND", "Medication not found");
  const ownerCheck = await checkOwner(med.pharmacyId, req.user);
  if (ownerCheck === "forbidden") return fail(res, 403, "FORBIDDEN", "You do not have permission for this action");
  await med.deleteOne();
  return success(res, { message: "Medication deleted" });
}