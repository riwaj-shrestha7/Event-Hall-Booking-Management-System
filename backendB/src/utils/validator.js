const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2 || name.trim().length > 100) {
    return "Name must be between 2 and 100 characters";
  }
  if (email.trim().length > 255 || !EMAIL_REGEX.test(email.trim())) {
    return "Email must be valid and at most 255 characters";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  return null;
}
export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  if (email.trim().length > 255 || !EMAIL_REGEX.test(email.trim())) {
    return "Email must be valid and at most 255 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  return null;
}

export function validateHall(body) {
  const { name, location, capacity, price_per_day, description } = body ?? {};
  if (typeof name !== "string" || typeof location !== "string" || !name.trim() || !location.trim()) {
    return "Name and location are required";
  }
  if (name.trim().length > 150 || location.trim().length > 200) {
    return "Name or location is too long";
  }
  if (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0) {
    return "Capacity must be a positive integer";
  }
  if (price_per_day === "" || price_per_day == null || !(Number(price_per_day) >= 0 && Number(price_per_day) < 1e10)) {
    return "Price must be a number that is not negative";
  }
  if (description != null && typeof description !== "string") {
    return "Description must be text";
  }
  return null;
}