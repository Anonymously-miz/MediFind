import Medication from "../models/medication.model.js";
import Inventory from "../models/inventory.model.js";
import Pharmacy from "../models/pharmacy.model.js";

// CREATE MEDICATION AND PHARMACY INVENTORY
export const createMedication = async (data) => {
  const {
    name,
    genericName,
    dosage,
    form,
    price,
    stock,
    pharmacyId,
    description,
  } = data;

  // 1. Check pharmacy
  const pharmacy = await Pharmacy.findById(pharmacyId);

  if (!pharmacy) {
    throw new Error("Pharmacy not found");
  }

  if (!pharmacy.isVerified || !pharmacy.isActive) {
    throw new Error("Pharmacy is not approved for listings");
  }

  // 2. Find existing medication
  let medication = await Medication.findOne({
    name: {
      $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      $options: "i",
    },
    genericName: genericName || "",
    dosage: dosage || "",
    form: form || "",
  });

  // 3. Create medication if it doesn't exist
  if (!medication) {
    medication = await Medication.create({
      name,
      genericName,
      dosage,
      form,
    });
  }

  // 4. Check existing pharmacy inventory
  const existingInventory = await Inventory.findOne({
    medicationId: medication._id,
    pharmacyId,
  });

  if (existingInventory) {
    throw new Error("This medication already exists in this pharmacy");
  }

  // 5. Create inventory
  const inventory = await Inventory.create({
    medicationId: medication._id,
    pharmacyId,
    price,
    stock,
    description,
  });

  return inventory;
};

// GET ALL MEDICATION LISTINGS
export const getMedications = async () => {
  return await Inventory.find()
    .populate("medicationId")
    .populate("pharmacyId")
    .sort({ createdAt: -1 }); // -1 means descending order.
};

// GET ONE MEDICATION LISTING
export const getMedicationById = async (id) => {
  return await Inventory.findById(id)
    .populate("medicationId")
    .populate("pharmacyId");
};

// UPDATE PRICE, STOCK OR DESCRIPTION
export const updateMedication = async (id, data, pharmacyId) => {
  return await Inventory.findOneAndUpdate(
    {
      _id: id,
      pharmacyId,
    },
    {
      $set: data,
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("medicationId")
    .populate("pharmacyId");
};

// DELETE PHARMACY INVENTORY LISTING
export const deleteMedication = async (id, pharmacyId) => {
  return await Inventory.findOneAndDelete({
    _id: id,
    pharmacyId,
  });
};
