const User = require('../models/user.model');
const { normalizePhone, isValidPhone } = require('../utils/phone');
const { success, fail } = require('../utils/response');

async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return fail(res, 404, 'User not found');
    return success(res, { user, status: user.isActive ? 'ACTIVE' : 'INACTIVE' });
  } catch (err) {
    next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const updates = {};
    const { fullName, phone, photo, notificationPrefs } = req.body;

    if (fullName !== undefined) {
      if (!String(fullName).trim()) return fail(res, 400, 'Full name cannot be empty');
      updates.fullName = String(fullName).trim();
    }

    if (phone !== undefined) {
      const clean = normalizePhone(phone);
      if (!isValidPhone(clean)) return fail(res, 400, 'A valid phone number is required');
      updates.phone = clean;
    }

    if (photo !== undefined) {
      if (photo !== null && typeof photo !== 'string') return fail(res, 400, 'photo must be a URL');
      updates.photo = photo;
    }

    if (notificationPrefs !== undefined) {
      if (typeof notificationPrefs !== 'object' || notificationPrefs === null) {
        return fail(res, 400, 'notificationPrefs must be an object');
      }
      for (const key of ['email', 'sms', 'push']) {
        if (notificationPrefs[key] === undefined) continue;
        if (typeof notificationPrefs[key] !== 'boolean') {
          return fail(res, 400, `notificationPrefs.${key} must be true or false`);
        }
        updates[`notificationPrefs.${key}`] = notificationPrefs[key];
      }
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return fail(res, 404, 'User not found');
    return success(res, { user });
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'Phone number already registered');
    next(err);
  }
}

module.exports = { getMe, updateMe };