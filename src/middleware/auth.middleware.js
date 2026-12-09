<<<<<<< HEAD
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/index.js';
import { fail } from '../utils/response.js';

// protect: missing or bad token → 401, sets req.user = { id, role, email }
export function protect(req, res, next) {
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
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, 403, 'Forbidden');
    }
    next();
  };
}

export const authenticate = protect;
=======
import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ status: "error", error: { code: 401, type: "UNAUTHORIZED", message: "No authentication token" } });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not configured");

    req.user = jwt.verify(authHeader.slice(7), secret);
    next();
  } catch (error) {
    return res.status(401).json({ status: "error", error: { code: 401, type: "UNAUTHORIZED", message: "Invalid or expired token" } });
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ status: "error", error: { code: 403, type: "FORBIDDEN", message: "No permission" } });
  }
  next();
};
>>>>>>> d3e268dbb81f9cfb25bb870a4283ade111bbf13e
