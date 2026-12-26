import pool from "../config/db.js";

// Create users table and migrate existing roles
export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'customer',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_approved BOOLEAN NOT NULL DEFAULT TRUE"
  );

  // Remove the old role restriction
  await pool.query(`
    ALTER TABLE users
    DROP CONSTRAINT IF EXISTS users_role_check
  `);

  // Convert old roles into HallMate roles
  await pool.query(`
    UPDATE users
    SET role = 'customer'
    WHERE role = 'student'
  `);

  await pool.query(`
    UPDATE users
    SET role = 'technician'
    WHERE role = 'teacher'
  `);

  // Set the default role for new registrations
  await pool.query(`
    ALTER TABLE users
    ALTER COLUMN role SET DEFAULT 'customer'
  `);

  // Allow only HallMate roles
  await pool.query(`
    ALTER TABLE users
    ADD CONSTRAINT users_role_check
    CHECK (role IN ('admin', 'customer', 'technician'))
  `);

  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_path TEXT");

  console.log("Users table initialized successfully.");
}

const PUBLIC_COLUMNS = "id, name, email, role, avatar_path, created_at";

const AUTHORIZED_ROLES = ["admin", "technician"];

// Find user using email
export async function findByEmail(email) {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  return result.rows[0];
}

// Find user using ID
export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );

  return result.rows[0];
}

// Register a customer, or a coordinator who must be approved by the admin
export async function createUser(name, email, passwordHash, role) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, is_approved)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role, role === "customer"]
  );

  return result.rows[0];
}

export async function findPendingCoordinators() {
  const result = await pool.query(
    "SELECT id, name, email FROM users WHERE role = 'technician' AND NOT is_approved ORDER BY id"
  );
  return result.rows;
}

export async function approveCoordinator(id) {
  const result = await pool.query(
    "UPDATE users SET is_approved = TRUE WHERE id = $1 AND role = 'technician' AND NOT is_approved RETURNING id",
    [id]
  );
  return result.rows[0];
}

export async function rejectCoordinator(id) {
  const result = await pool.query(
    "DELETE FROM users WHERE id = $1 AND role = 'technician' AND NOT is_approved RETURNING id",
    [id]
  );
  return result.rows[0];
}

// Create an authorized Admin or Technician account
export async function createAuthorizedUser(
  name,
  email,
  passwordHash,
  role
) {
  if (!AUTHORIZED_ROLES.includes(role)) {
    throw new Error(
      "Only admin or technician accounts can be created here."
    );
  }

  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role]
  );

  return result.rows[0];
}

export async function setAvatar(id, avatarPath) {
  const result = await pool.query(
    `UPDATE users SET avatar_path = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [avatarPath, id]
  );
  return result.rows[0];
}
