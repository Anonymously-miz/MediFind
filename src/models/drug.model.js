import mongoose from "mongoose";

const medicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    pharmacyId: { type: mongoose.Schema.Types.ObjectId, ref: "Pharmacy", required: true },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

const Medication = mongoose.models.Medication || mongoose.model("Medication", medicationSchema);

export default Medication;
