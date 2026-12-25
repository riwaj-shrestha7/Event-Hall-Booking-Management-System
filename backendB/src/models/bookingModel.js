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
    CREATE UNIQUE INDEX IF NOT EXISTS bookings_slot_unique
    ON bookings (hall_id, event_date, time_slot) WHERE status <> 'rejected'
  `);
}

const SELECT = `
  SELECT b.id, b.user_id, b.hall_id, to_char(b.event_date, 'YYYY-MM-DD') AS event_date,
         b.time_slot, b.guests, b.status, b.created_at, h.name AS hall_name, u.name AS customer_name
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

export async function create(userId, { hall_id, event_date, time_slot, guests }) {
  const result = await pool.query(
    `INSERT INTO bookings (user_id, hall_id, event_date, time_slot, guests)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [userId, hall_id, event_date, time_slot, guests]
  );
  return findById(result.rows[0].id);
}

export async function update(id, { event_date, time_slot, guests }) {
  await pool.query(
    `UPDATE bookings SET event_date = $1, time_slot = $2, guests = $3, status = 'pending'
     WHERE id = $4`,
    [event_date, time_slot, guests, id]
  );
  return findById(id);
}

export async function setStatus(id, status) {
  await pool.query("UPDATE bookings SET status = $1 WHERE id = $2", [status, id]);
  return findById(id);
}

export async function remove(id) {
  await pool.query("DELETE FROM bookings WHERE id = $1", [id]);
}