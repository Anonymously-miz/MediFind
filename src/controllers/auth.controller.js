const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const { signToken } = require('../utils/token');
const { bcryptRounds } = require('../config');

const ROLES = ['user', 'pharmacy_admin'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d{7,15}$/;

// Removes spaces, dashes and brackets so "+232 77-123 456" matches the stored value
function normalizePhone(value) {
  return String(value).replace(/[\s()-]/g, '');
}

async function register(req, res, next) {
  try {
    const { name, email, password, role = 'user', acceptedTerms } = req.body;
    const phone = req.body.phone ? normalizePhone(req.body.phone) : '';

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ message: 'A valid email is required' });
    }
    if (!phone || !PHONE_RE.test(phone)) {
      return res.status(400).json({ message: 'A valid phone number is required' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    if (!ROLES.includes(role)) {
      return res.status(400).json({ message: 'Role must be "user" or "pharmacy_admin"' });
    }
    if (acceptedTerms !== true) {
      return res.status(400).json({ message: 'You must accept the terms and privacy policy' });
    }

    const hash = await bcrypt.hash(password, bcryptRounds);
    const user = await User.create({
      name,
      email,
      phone,
      password: hash,
      role,
      acceptedTerms: true,
      acceptedTermsAt: new Date(),
    });

    res.status(201).json({ user, token: signToken(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email or phone number already registered' });
    }
    next(err);
  }
}

// Accepts an email or a phone number in one field called "identifier".
async function login(req, res, next) {
  try {
    const { password } = req.body;
    const raw = req.body.identifier || req.body.email || req.body.phone || '';
    const identifier = String(raw).trim();

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email or phone and password are required' });
    }

    // An email contains "@", anything else is treated as a phone number
    const query = identifier.includes('@')
      ? { email: identifier.toLowerCase() }
      : { phone: normalizePhone(identifier) };

    const user = await User.findOne(query).select('+password');
    const valid = user && (await bcrypt.compare(password, user.password));
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email/phone or password' });
    }

    res.json({ user, token: signToken(user) });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };