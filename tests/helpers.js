// tests/helpers.js
import mongoose from "mongoose";
import User from "../src/models/auth.model.js";
import Pharmacy from "../src/models/pharmacy.model.js";
import Medication from "../src/models/drug.model.js";
import Order from "../src/models/order.model.js";

let patientSequence = 0;

// Fake logged-in user — mimics what Person 1 protect middleware will set as req.user
export const makePatient = async () => {
  patientSequence += 1;
  const user = await User.create({
    fullName: "Ishmail Abass Kamara",
    email: `patient${patientSequence}@test.com`,
    phone: `+232761234${String(patientSequence).padStart(3, "0")}`,
    password: "elMummiz12",
    role: "PATIENT",
  });
  return user;
};

export const makePharmacyUser = async () => {
  const user = await User.create({
    fullName: "City Care Owner",
    email: "pharmacy@test.com",
    phone: "+232761234568",
    password: "Pharm123!",
    role: "PHARMACY",
  });
  return user;
};

export const makePharmacy = async () => {
  const pharmacy = await Pharmacy.create({
    name: "City Care Pharmacy",
    address: "12 Main Street",
    city: "Freetown",
    phone: "+232761234567",
    openingHours: "8 AM - 10 PM",
  });
  return pharmacy;
};

export const makeMedication = async (pharmacyId, overrides = {}) => {
  const medication = await Medication.create({
    name: "Paracetamol 500mg",
    price: 2500,
    stock: 42,
    pharmacyId,
    description: "Pain relief",
    ...overrides,
  });
  return medication;
};

export const makeOrder = async ({ patientId, pharmacyId, medicationId }) => {
  const order = await Order.create({
    prescriptionId: "rx_55401",
    patientId,
    pharmacyId,
    deliveryAddressId: "12 Main Street, Freetown",
    items: [{ medicationId, quantity: 2 }],
    totalPrice: 5000,
    pickupCode: "MF-8K2P9X",
    status: "pending",
    note: "Call on arrival",
  });
  return order;
};


export const mockAuth = (app, user) => {

  return user;
};