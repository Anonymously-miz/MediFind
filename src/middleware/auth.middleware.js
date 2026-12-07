const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const { fail } = require('../utils/response');

// protect: missing or bad token → 401, sets req.user = { id, role, email }
function protect(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return fail(res, 401, 'Not authenticated');
  }
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = { id: payload.sub, role: payload.role, email: payload.email };
    next();
  } catch {
    return fail(res, 401, 'Invalid or expired token');
  }
}

// authorize: logged in but wrong role → 403
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, 403, 'Forbidden');
    }
    next();
  };
}

module.exports = { protect, authorize, authenticate: protect };