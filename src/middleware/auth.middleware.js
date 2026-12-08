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
