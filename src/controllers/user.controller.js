const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const { bcryptRounds } = require('../config');

async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

// Only name and phone can change. Email, role and password have their own rules.
async function updateMe(req, res, next) {
  try {
    const updates = {};
    if (req.body.name !== undefined) {
      if (!String(req.body.name).trim()) {
        return res.status(400).json({ message: 'Name cannot be empty' });
      }
      updates.name = req.body.name;
    }
    if (req.body.phone !== undefined) updates.phone = req.body.phone;

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: 'currentPassword and a newPassword of 8+ characters are required' });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return res.status(401).json({ message: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, bcryptRounds);
    await user.save();

    res.json({ message: 'Password updated' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, updateMe, changePassword };