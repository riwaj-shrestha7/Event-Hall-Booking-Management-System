import { verifyToken, COOKIE_NAME } from "../utils/token.js";
import { findById } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";

// Protects a route: only requests with a valid JWT may continue.
// The token is read from the httpOnly cookie set at login.
export async function protect(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new AppError("Not authenticated. Please log in.", 401);
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await findById(payload.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  req.user = user;
  next();
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError("You do not have permission to do this", 403);
    }
    next();
  };
}