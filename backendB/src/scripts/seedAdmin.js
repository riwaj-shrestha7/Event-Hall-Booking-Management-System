import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";

async function seedAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  }
  if (password.length < 8 || password.length > 72) {
    throw new Error("ADMIN_PASSWORD must be 8 to 72 characters");
  }

  await initDb();
  const passwordHash = await bcrypt.hash(password, 10);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Only one admin: any other admin becomes a customer
    await client.query(
      "UPDATE users SET role = 'customer' WHERE role = 'admin' AND email <> $1",
      [email]
    );
    await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = 'admin'`,
      [name, email, passwordHash]
    );
    await client.query(
      "CREATE UNIQUE INDEX IF NOT EXISTS users_single_admin ON users (role) WHERE role = 'admin'"
    );
    await client.query("COMMIT");
    console.log(`Admin account ready for ${email}`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

seedAdmin()
  .catch((error) => {
    console.error("Could not seed the admin:", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
