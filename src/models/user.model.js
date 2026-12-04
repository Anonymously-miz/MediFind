const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false }, // bcrypt hash, never returned
    phone: { type: String, required: true, unique: true, trim: true }, // String keeps leading 0 and +
    role: { type: String, enum: ['user', 'pharmacy_admin'], default: 'user' },
    acceptedTerms: { type: Boolean, required: true },
    acceptedTermsAt: { type: Date, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('User', userSchema);