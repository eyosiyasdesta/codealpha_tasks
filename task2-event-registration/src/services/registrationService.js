const pool = require("../config/db");

async function createRegistration(eventId, name, email) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      const error = new Error("event not found");
      error.status = 404;
      throw error;
    }

    const countResult = await client.query(
      "SELECT COUNT(*) FROM registrations WHERE event_id = $1",
      [eventId],
    );

    const registeredCount = Number(countResult.rows[0].count);
    const capacity = eventResult.rows[0].capacity;

    if (registeredCount >= capacity) {
      const error = new Error("event is full");
      error.status = 409;
      throw error;
    }

    let userResult = await client.query(
      "SELECT id FROM users WHERE email = $1",
      [email.trim()],
    );

    let userId;

    if (userResult.rows.length > 0) {
      userId = userResult.rows[0].id;
    } else {
      userResult = await client.query(
        `INSERT INTO users (name, email)
         VALUES ($1, $2) RETURNING id`,
        [name.trim(), email.trim()],
      );

      userId = userResult.rows[0].id;
    }

    await client.query(
      "INSERT INTO registrations (user_id, event_id) VALUES ($1, $2)",
      [userId, eventId],
    );

    await client.query("COMMIT");

    return { userId, eventId };
  } catch (err) {
    await client.query("ROLLBACK");

    if (err.code === "23505") {
      err.status = 409;
      err.message = "you are already registered for this event";
    }

    throw err;
  } finally {
    client.release();
  }
}

async function getUserRegistrations(userId) {
  const userResult = await pool.query("SELECT id FROM users WHERE id = $1", [
    userId,
  ]);

  if (userResult.rows.length === 0) {
    const error = new Error("user not found");
    error.status = 404;
    throw error;
  }

  const { rows } = await pool.query(
    `SELECT
      registrations.id,
      registrations.user_id,
      registrations.event_id,
      events.title,
      events.date,
      events.location
     FROM registrations
     JOIN events ON registrations.event_id = events.id
     WHERE registrations.user_id = $1`,
    [userId],
  );

  return rows;
}

async function deleteRegistration(registrationId) {
  const result = await pool.query(
    "DELETE FROM registrations WHERE id = $1 RETURNING id",
    [registrationId],
  );

  if (result.rows.length === 0) {
    const error = new Error("registration not found");
    error.status = 404;
    throw error;
  }
}

module.exports = {
  createRegistration,
  getUserRegistrations,
  deleteRegistration,
};
