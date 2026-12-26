import pool from "../config/db.js";

export async function createBookingsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
      event_date DATE NOT NULL,
      time_slot VARCHAR(50) NOT NULL,
      guests INTEGER NOT NULL CHECK (guests > 0),
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`
    ALTER TABLE bookings
      ADD COLUMN IF NOT EXISTS event_type VARCHAR(40),
      ADD COLUMN IF NOT EXISTS services TEXT[] NOT NULL DEFAULT '{}',
      ADD COLUMN IF NOT EXISTS total NUMERIC(12, 2),
      ADD COLUMN IF NOT EXISTS setup_done BOOLEAN NOT NULL DEFAULT FALSE
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS bookings_slot_unique
    ON bookings (hall_id, event_date, time_slot) WHERE status <> 'rejected'
  `);
}

const SELECT = `
  SELECT b.id, b.user_id, b.hall_id, to_char(b.event_date, 'YYYY-MM-DD') AS event_date,
         b.time_slot, b.guests, b.status, b.created_at, b.event_type, b.services, b.total, b.setup_done, h.name AS hall_name, u.name AS customer_name
  FROM bookings b
  JOIN halls h ON h.id = b.hall_id
  JOIN users u ON u.id = b.user_id`;

export async function findAll(userId) {
  const where = userId ? "WHERE b.user_id = $1" : "";
  const result = await pool.query(`${SELECT} ${where} ORDER BY b.event_date, b.id`, userId ? [userId] : []);
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(`${SELECT} WHERE b.id = $1`, [id]);
  return result.rows[0];
}

export async function create(userId, data) {
  const { hall_id, event_date, time_slot, guests, event_type, services, total } = data;
  const result = await pool.query(
    `INSERT INTO bookings (user_id, hall_id, event_date, time_slot, guests, event_type, services, total)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [userId, hall_id, event_date, time_slot, guests, event_type, services, total]
  );
  return findById(result.rows[0].id);
}

export async function update(id, { event_date, time_slot, guests, event_type, services, total }) {
  await pool.query(
    `UPDATE bookings SET event_date = $1, time_slot = $2, guests = $3, status = 'pending', setup_done = FALSE,
       event_type = $4, services = $5, total = $6
     WHERE id = $7`,
    [event_date, time_slot, guests, event_type, services, total, id]
  );
  return findById(id);
}

export async function findSlots(hallId, date, excludeId) {
  const result = await pool.query(
    `SELECT time_slot FROM bookings
     WHERE hall_id = $1 AND event_date = $2 AND status <> 'rejected' AND id <> $3`,
    [hallId, date, excludeId]
  );
  return result.rows.map((row) => row.time_slot);
}

export async function setStatus(id, status) {
  await pool.query("UPDATE bookings SET status = $1 WHERE id = $2", [status, id]);
  return findById(id);
}

export async function remove(id) {
  await pool.query("DELETE FROM bookings WHERE id = $1", [id]);
}
export async function markSetupDone(id) {
  await pool.query("UPDATE bookings SET setup_done = TRUE WHERE id = $1", [id]);
  return findById(id);
}
