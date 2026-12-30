const pool = require("../config/db");

async function getAllEvents() {
  const { rows } = await pool.query("SELECT * FROM events ORDER BY date");
  return rows;
}

async function getEventById(id) {
  const { rows } = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  return rows[0];
}

module.exports = { getAllEvents, getEventById };
