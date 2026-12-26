import pool from "../config/db.js";

export async function createVenuesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS venue_proposals (
      id SERIAL PRIMARY KEY,
      hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
      coordinator_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      about TEXT NOT NULL,
      max_people INTEGER NOT NULL,
      food TEXT NOT NULL,
      price_per_plate NUMERIC(10, 2) NOT NULL,
      decoration TEXT NOT NULL,
      decoration_price NUMERIC(10, 2) NOT NULL,
      lighting TEXT NOT NULL,
      lighting_price NUMERIC(10, 2) NOT NULL,
      images TEXT[] NOT NULL DEFAULT '{}',
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected'))
    )
  `);
  await pool.query(`
    ALTER TABLE venue_proposals
      ALTER COLUMN hall_id DROP NOT NULL,
      ADD COLUMN IF NOT EXISTS name VARCHAR(150),
      ADD COLUMN IF NOT EXISTS location VARCHAR(200),
      ADD COLUMN IF NOT EXISTS price_per_day NUMERIC(10, 2)
  `);
}

const SELECT = `SELECT v.*, COALESCE(h.name, v.name) AS hall_name, u.name AS coordinator_name
  FROM venue_proposals v
  LEFT JOIN halls h ON h.id = v.hall_id
  JOIN users u ON u.id = v.coordinator_id`;

// Admin sees all, a coordinator sees their own, a customer sees approved ones
export async function findFor(user) {
  const [where, values] =
    user.role === "admin" ? ["", []]
    : user.role === "technician" ? ["WHERE v.coordinator_id = $1", [user.id]]
    : ["WHERE v.status = 'approved'", []];
  const result = await pool.query(`${SELECT} ${where} ORDER BY v.id DESC`, values);
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(`${SELECT} WHERE v.id = $1`, [id]);
  return result.rows[0];
}

export async function create(coordinatorId, values) {
  const columns = Object.keys(values);
  const marks = columns.map((_, i) => `$${i + 2}`);
  const result = await pool.query(
    `INSERT INTO venue_proposals (coordinator_id, ${columns}) VALUES ($1, ${marks}) RETURNING id`,
    [coordinatorId, ...Object.values(values)]
  );
  return findById(result.rows[0].id);
}

export async function addImage(id, imagePath) {
  await pool.query(
    "UPDATE venue_proposals SET images = array_append(images, $1), status = 'pending' WHERE id = $2",
    [imagePath, id]
  );
  return findById(id);
}

export async function setStatus(id, status) {
  await pool.query("UPDATE venue_proposals SET status = $1 WHERE id = $2", [status, id]);
  return findById(id);
}

export async function remove(id) {
  await pool.query("DELETE FROM venue_proposals WHERE id = $1", [id]);
}
export async function linkHall(id, hallId) {
  await pool.query("UPDATE venue_proposals SET hall_id = $1 WHERE id = $2", [hallId, id]);
}
