import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { createUser, findByEmail } from "../models/userModel.js";

export async function register(req, res) {
  const error = validateRegister(req.body);

  if (error) {
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();

  const existing = await findByEmail(email);

  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);

  // Admin accounts can never be created here
  const role = req.body.role === "technician" ? "technician" : "customer";
  const user = await createUser(name, email, passwordHash, role);

  res.status(201).json({
    message: "Registered successfully",
    user,
  });
}

export async function login(req, res) {
  const error = validateLogin(req.body);

  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);

  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.is_approved) {
    throw new AppError("Your coordinator account is waiting for admin approval", 403);
  }

  const token = signToken(user.id);

  res.cookie(COOKIE_NAME, token, cookieOptions);

  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_path: user.avatar_path,
    },
  });
}

export async function me(req, res) {
  res.json({ user: req.user });
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
