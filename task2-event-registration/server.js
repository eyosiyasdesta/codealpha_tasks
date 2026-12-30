require("dotenv").config();
const express = require("express");
const pool = require("./db");

const app = express();
app.use(express.json());

app.get("/events", async (req, res) => {
  const { rows } = await pool.query("SELECT * FROM events ORDER BY date");
  res.json(rows);
});

app.get("/events/:id", async (req, res) => {
  const id = Number(req.params.id); // ✅ inside

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "invalid event id" });
  }

  const { rows } = await pool.query("SELECT * FROM events WHERE id = $1", [id]);

  if (rows.length === 0) {
    return res.status(404).json({ error: "event not found" });
  }

  res.json(rows[0]);
});
app.post("/registrations", async (req, res) => {
  const { event_id, name, email } = req.body;

  // 1. Validate required fields
  if (!event_id || !name?.trim() || !email?.trim()) {
    return res.status(400).json({
      error: "missing required fields",
    });
  }

  // 2. Validate event ID
  const eventId = Number(event_id);

  if (!Number.isInteger(eventId) || eventId < 1) {
    return res.status(400).json({
      error: "invalid event id",
    });
  }

  const client = await pool.connect();

  try {
    // 3. Start a new transaction
    await client.query("BEGIN");

    // 3. Check whether the event exists and lock it
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        error: "event not found",
      });
    }

    // 4. Check event capacity
    const countResult = await client.query(
      "SELECT COUNT(*) FROM registrations WHERE event_id = $1",
      [eventId],
    );

    const registeredCount = Number(countResult.rows[0].count);
    const capacity = eventResult.rows[0].capacity;

    if (registeredCount >= capacity) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        error: "event is full",
      });
    }

    // 5. Find existing user or create a new one
    let userResult = await client.query(
      "SELECT id FROM users WHERE email = $1",
      [email.trim()],
    );

    let userId;

    if (userResult.rows.length > 0) {
      userId = userResult.rows[0].id;
    } else {
      userResult = await client.query(
        "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id",
        [name.trim(), email.trim()],
      );

      userId = userResult.rows[0].id;
    }

    // 6. Create registration
    await client.query(
      "INSERT INTO registrations (user_id, event_id) VALUES ($1, $2)",
      [userId, eventId],
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "registration successful",
      userId,
      eventId,
    });
  } catch (err) {
    await client.query("ROLLBACK");

    if (err.code === "23505") {
      return res.status(409).json({
        error: "you are already registered for this event",
      });
    }

    console.error(err);

    res.status(500).json({
      error: "something went wrong",
    });
  } finally {
    client.release();
  }
});
app.get("/registrations/:userId", async (req, res) => {
  const userId = Number(req.params.userId);

  // Validate user ID
  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(400).json({ error: "invalid user id" });
  }

  try {
    // Check whether user exists
    const userResult = await pool.query("SELECT id FROM users WHERE id = $1", [
      userId,
    ]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "user not found" });
    }

    // Get user's registrations and event details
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

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "something went wrong" });
  }
});
app.delete("/registrations/:registrationId", async (req, res) => {
  const registrationId = Number(req.params.registrationId);

  if (!Number.isInteger(registrationId) || registrationId < 1) {
    return res.status(400).json({ error: "invalid registration id" });
  }

  try {
    // Check whether the registration exists
    const registrationResult = await pool.query(
      "SELECT id FROM registrations WHERE id = $1",
      [registrationId],
    );

    if (registrationResult.rows.length === 0) {
      return res.status(404).json({ error: "registration not found" });
    }

    // Delete the registration
    await pool.query("DELETE FROM registrations WHERE id = $1", [
      registrationId,
    ]);

    res.json({ message: "registration deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "something went wrong" });
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "something went wrong" });
});
app.listen(process.env.PORT || 3000, () => console.log("Server running 🚀"));
