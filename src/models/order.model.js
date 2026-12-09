import mongoose from "mongoose";

// items sub-schema: one line in an order
const orderItemSchema = new mongoose.Schema(
  {
    medicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medication", 
      required: [true, "medicationId is required"],
    },
    quantity: {
      type: Number,
      required: [true, "quantity is required"],
      min: [1, "quantity must be at least 1"],
    },
  },
  { _id: false } 
);

const orderSchema = new mongoose.Schema(
  {
    prescriptionId: {
      type: String,
      required: [true, "prescriptionId is required"],
      trim: true,
    },

    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "patientId is required"],
    },

    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: [true, "pharmacyId is required"],
    },

    deliveryAddressId: {
      type: String,
      required: [true, "deliveryAddressId is required"],
      trim: true
    },

    items: {
      type: [orderItemSchema],
      required: [true, "items are required"],
      validate: {
        validator: function (value) {
          return Array.isArray(value) && value.length >= 1;
        },
        message: "items must contain at least 1 medication",
      },
    },

    totalPrice: {
      type: Number,
      required: [true, "totalPrice is required"],
      min: [0, "totalPrice cannot be negative"],
    },

    pickupCode: {
      type: String,
      required: [true, "pickupCode is required"],
      unique: true,
    },

    status: {
      type: String,
      enum: {
        values: ["pending", "confirmed", "ready", "picked_up", "cancelled"],
        message: "{VALUE} is not a valid status",
      },
      default: "pending",
    },

    note: {
      type: String,
      maxlength: [200, "note cannot be more than 200 characters"],
      trim: true,
    },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;