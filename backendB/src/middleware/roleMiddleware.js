import { AppError } from "../utils/AppError.js";

// Restrict routes according to user roles
export function authorizeRoles(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user) {
      throw new AppError("Not authenticated. Please log in.", 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        "You do not have permission to perform this action.",
        403
      );
    }

    next();
  };
}