import { verifyToken, COOKIE_NAME } from "../utils/token.js";
import { findById } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";

// Protects a route: only requests with a valid JWT may continue.
// The token is read from the cookie (set at login) or from an
// "Authorization: Bearer <token>" header.
export async function protect(req, res, next) {
  let token = req.cookies?.[COOKIE_NAME];

  const header = req.headers.authorization;
  if (!token && header && header.startsWith("Bearer ")) {
    token = header.slice(7);
  }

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
