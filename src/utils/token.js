const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { jwtSecret, accessTokenExpiresIn } = require('../config');

// The access token carries id, role and email, which is what protect() sets on req.user
function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, jwtSecret, {
    expiresIn: accessTokenExpiresIn,
  });
}

// Random token for refresh and password reset. The client gets the raw value,
// the database stores only the hash.
function createRandomToken() {
  return crypto.randomBytes(40).toString('hex');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { signAccessToken, createRandomToken, hashToken };