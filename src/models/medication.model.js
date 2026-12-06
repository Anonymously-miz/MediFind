
import mongoose from "mongoose";

const medicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    genericName: {
      type: String,
      trim: true,
      default: ""
    },

    dosage: {
      type: String,
      trim: true,
      default: ""
    },

    form: {
      type: String,
      trim: true,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Medication = mongoose.model(
  "Medication",
  medicationSchema
);

export default Medication;
