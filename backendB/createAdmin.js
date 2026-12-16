import bcrypt from "bcryptjs";
import { createAuthorizedUser } from "./src/models/userModel.js";
import pool from "./src/config/db.js";

async function createAdmin() {
  try {
    const name = "HallMate Admin";
    const email = "admin@test.com";
    const password = "Admin12345";

    const passwordHash = await bcrypt.hash(password, 10);

    const admin = await createAuthorizedUser(
      name,
      email,
      passwordHash,
      "admin"
    );

    console.log("Admin account created successfully!");
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await pool.end();
  }
}

createAdmin();