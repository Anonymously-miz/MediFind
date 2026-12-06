const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const RefreshToken = require('../models/refreshToken.model');
const { signAccessToken, createRandomToken, hashToken } = require('../utils/token');
const { normalizePhone, isValidPhone } = require('../utils/phone');
const { success, fail } = require('../utils/response');
const { bcryptRounds, refreshTokenDays, resetTokenMinutes } = require('../config');

const PUBLIC_ROLES = ['PATIENT', 'PHARMACY']; // ADMIN is never self-registered
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Creates a new refresh token and returns both tokens
async function issueTokens(user) {
  const refreshToken = createRandomToken();
  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + refreshTokenDays * 24 * 60 * 60 * 1000),
  });
  return { accessToken: signAccessToken(user), refreshToken };
}

async function register(req, res, next) {
  try {
    const { fullName, email, password, role = 'PATIENT', acceptedTerms } = req.body;
    const phone = normalizePhone(req.body.phone);

    if (!fullName || !String(fullName).trim()) return fail(res, 400, 'Full name is required');
    if (!email || !EMAIL_RE.test(email)) return fail(res, 400, 'A valid email is required');
    if (!isValidPhone(phone)) return fail(res, 400, 'A valid phone number is required');
    if (!password || password.length < 8) {
      return fail(res, 400, 'Password must be at least 8 characters');
    }
    if (!PUBLIC_ROLES.includes(role)) return fail(res, 400, 'Role must be PATIENT or PHARMACY');
    if (acceptedTerms !== true) {
      return fail(res, 400, 'You must accept the terms and privacy policy');
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email,
      phone,
      password: await bcrypt.hash(password, bcryptRounds),
      role,
      acceptedTerms: true,
      acceptedTermsAt: new Date(),
    });

    const tokens = await issueTokens(user);
    return success(res, { user, tokens }, 201);
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'Email or phone number already registered');
    next(err);
  }
}

// Accepts an email or phone in "identifier"
async function login(req, res, next) {
  try {
    const { password } = req.body;
    const identifier = String(req.body.identifier || req.body.email || req.body.phone || '').trim();

    if (!identifier || !password) {
      return fail(res, 400, 'Email or phone and password are required');
    }

    const query = identifier.includes('@')
      ? { email: identifier.toLowerCase() }
      : { phone: normalizePhone(identifier) };

    const user = await User.findOne(query).select('+password');
    const valid = user && (await bcrypt.compare(password, user.password));
    if (!valid) return fail(res, 401, 'Invalid credentials');
    if (!user.isActive) return fail(res, 403, 'Account is inactive');

    const tokens = await issueTokens(user);
    return success(res, { user, tokens });
  } catch (err) {
    next(err);
  }
}

// Rotation: each refresh token works once. Using it deletes it and issues a new pair.
async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return fail(res, 400, 'refreshToken is required');

    const stored = await RefreshToken.findOneAndDelete({ tokenHash: hashToken(refreshToken) });
    if (!stored || stored.expiresAt < new Date()) {
      return fail(res, 401, 'Invalid or expired refresh token');
    }

    const user = await User.findById(stored.userId);
    if (!user || !user.isActive) return fail(res, 401, 'Invalid or expired refresh token');

    const tokens = await issueTokens(user);
    return success(res, { tokens });
  } catch (err) {
    next(err);
  }
}

// With a refreshToken in the body, logs out that session only.
// Without one, revokes every session for the user.
async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body || {};
    if (refreshToken) {
      await RefreshToken.deleteOne({ tokenHash: hashToken(refreshToken), userId: req.user.id });
    } else {
      await RefreshToken.deleteMany({ userId: req.user.id });
    }
    return success(res, { message: 'Logged out' });
  } catch (err) {
    next(err);
  }
}

// Always returns the same message, so it doesn't reveal which emails exist
async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const user = email ? await User.findOne({ email }) : null;

    if (user) {
      const token = createRandomToken();
      user.resetPasswordTokenHash = hashToken(token);
      user.resetPasswordExpires = new Date(Date.now() + resetTokenMinutes * 60 * 1000);
      await user.save({ validateBeforeSave: false });

      // MVP: email is mocked, so the token is printed to the server console
      console.log(`[DEV] Password reset token for ${email}: ${token}`);
    }

    return success(res, { message: 'If that account exists, a reset link has been sent' });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    if (!token) return fail(res, 400, 'Reset token is required');
    if (!password || password.length < 8) {
      return fail(res, 400, 'Password must be at least 8 characters');
    }

    const user = await User.findOne({
      resetPasswordTokenHash: hashToken(token),
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpires');

    if (!user) return fail(res, 400, 'Reset token is invalid or expired');

    user.password = await bcrypt.hash(password, bcryptRounds);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    // Sign out every session, since the password changed
    await RefreshToken.deleteMany({ userId: user._id });

    return success(res, { message: 'Password reset. Please log in again.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout, forgotPassword, resetPassword };