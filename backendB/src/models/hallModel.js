import pool from "../config/db.js";

// Create halls table
export async function createHallsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS halls (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      location VARCHAR(200) NOT NULL,
      capacity INTEGER NOT NULL CHECK (capacity > 0),
      price_per_day NUMERIC(12, 2) NOT NULL CHECK (price_per_day >= 0),
      description TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query("ALTER TABLE halls ADD COLUMN IF NOT EXISTS image_path TEXT");
}

// Get all halls
export async function findAll({ search, activeOnly } = {}) {
  const conditions = [];
  const values = [];

  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    conditions.push(
      `(LOWER(name) LIKE $${values.length} OR LOWER(location) LIKE $${values.length})`
    );
  }

  if (activeOnly === true) {
    conditions.push("is_active = TRUE");
  }

  const where = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const result = await pool.query(
    `SELECT * FROM halls ${where} ORDER BY id`,
    values
  );

  return result.rows;
}

// Find hall by ID
export async function findById(id) {
  const result = await pool.query(
    "SELECT * FROM halls WHERE id = $1",
    [id]
  );

  return result.rows[0];
}

// Create a new hall
export async function create({
  name,
  location,
  capacity,
  price_per_day,
  description
}) {
  const result = await pool.query(
    `INSERT INTO halls
      (name, location, capacity, price_per_day, description)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, location, capacity, price_per_day, description || null]
  );

  return result.rows[0];
}

// Update hall details
export async function update(
  id,
  { name, location, capacity, price_per_day, description }
) {
  const result = await pool.query(
    `UPDATE halls
     SET name = $1,
         location = $2,
         capacity = $3,
         price_per_day = $4,
         description = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [name, location, capacity, price_per_day, description || null, id]
  );

  return result.rows[0];
}

// Delete hall
export async function remove(id) {
  const result = await pool.query(
    "DELETE FROM halls WHERE id = $1 RETURNING *",
    [id]
  );

  return result.rows[0];
}

// Activate or deactivate hall
export async function updateStatus(id, is_active) {
  const result = await pool.query(
    `UPDATE halls
     SET is_active = $1,
         updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [is_active, id]
  );

  return result.rows[0];
}

export async function setImage(id, imagePath) {
  const result = await pool.query(
    "UPDATE halls SET image_path = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
    [imagePath, id]
  );
  return result.rows[0];
}