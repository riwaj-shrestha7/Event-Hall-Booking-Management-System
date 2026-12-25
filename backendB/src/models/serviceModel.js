import pool from "../config/db.js";

export async function createServicesTable() {
  const exists = await pool.query("SELECT to_regclass('services') AS name");
  if (exists.rows[0].name) return;

  await pool.query(`
    CREATE TABLE services (
      id SERIAL PRIMARY KEY,
      code VARCHAR(80) NOT NULL UNIQUE,
      name VARCHAR(80) NOT NULL,
      category VARCHAR(50) NOT NULL,
      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
      per_guest BOOLEAN NOT NULL DEFAULT FALSE
    )
  `);
  await pool.query(`
    INSERT INTO services (code, name, category, price, per_guest) VALUES
      ('catering', 'Catering', 'Food', 900, TRUE),
      ('stage', 'Stage decoration', 'Decoration', 15000, FALSE),
      ('sound', 'Sound and lighting', 'Technical', 8000, FALSE)
  `);
}

export async function findAll() {
  const result = await pool.query("SELECT * FROM services ORDER BY id");
  return result.rows;
}

export async function create({ name, category, price, per_guest }) {
  const result = await pool.query(
    `INSERT INTO services (code, name, category, price, per_guest)
     VALUES (LOWER($1), $1, $2, $3, $4) RETURNING *`,
    [name, category, price, per_guest]
  );
  return result.rows[0];
}

export async function update(id, { name, category, price, per_guest }) {
  const result = await pool.query(
    "UPDATE services SET name = $1, category = $2, price = $3, per_guest = $4 WHERE id = $5 RETURNING *",
    [name, category, price, per_guest, id]
  );
  return result.rows[0];
}

export async function remove(id) {
  const result = await pool.query("DELETE FROM services WHERE id = $1 RETURNING *", [id]);
  return result.rows[0];
}
