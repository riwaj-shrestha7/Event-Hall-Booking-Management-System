import pool from "../config/db.js";
export async function createUsersTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS users (
id SERIAL PRIMARY KEY,
name VARCHAR(100) NOT NULL,
email VARCHAR(255) UNIQUE NOT NULL,
password_hash TEXT NOT NULL,
role VARCHAR(20) NOT NULL DEFAULT 'student'
CHECK (role IN ('admin', 'teacher', 'student')),
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  await pool.query(`
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
CHECK (role IN ('admin', 'teacher', 'student', 'technician'))
`);
}

const PUBLIC_COLUMNS = "id, name, email, role, created_at";
const AUTHORIZED_ROLES = ["admin", "technician"];

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}
export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}
export async function createUser(name, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash)
VALUES ($1, $2, $3)
RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash],
  );
  return result.rows[0];
}

export async function createAuthorizedUser(name, email, passwordHash, role) {
  if (!AUTHORIZED_ROLES.includes(role)) {
    throw new Error("Only admin or technician accounts can be created here.");
  }

  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
VALUES ($1, $2, $3, $4)
RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role],
  );
  return result.rows[0];
}
