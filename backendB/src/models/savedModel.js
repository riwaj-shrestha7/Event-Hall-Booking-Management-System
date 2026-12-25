import pool from "../config/db.js";

export async function createSavedTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS saved_halls (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
      PRIMARY KEY (user_id, hall_id)
    )
  `);
}

export async function findSaved(userId) {
  const result = await pool.query(
    `SELECT h.* FROM saved_halls s JOIN halls h ON h.id = s.hall_id
     WHERE s.user_id = $1 AND h.is_active ORDER BY h.name`,
    [userId]
  );
  return result.rows;
}

export async function save(userId, hallId) {
  await pool.query(
    "INSERT INTO saved_halls (user_id, hall_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [userId, hallId]
  );
}

export async function unsave(userId, hallId) {
  await pool.query("DELETE FROM saved_halls WHERE user_id = $1 AND hall_id = $2", [userId, hallId]);
}
