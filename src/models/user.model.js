const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false }, // bcrypt hash
    phone: { type: String, required: true, unique: true, trim: true }, // String keeps leading 0 and +
    role: { type: String, enum: ['PATIENT', 'PHARMACY', 'ADMIN'], default: 'PATIENT' },
    photo: { type: String, default: null },
    notificationPrefs: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true },
    },
    isActive: { type: Boolean, default: true },
    acceptedTerms: { type: Boolean, required: true },
    acceptedTermsAt: { type: Date, required: true },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.resetPasswordTokenHash;
        delete ret.resetPasswordExpires;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('User', userSchema);