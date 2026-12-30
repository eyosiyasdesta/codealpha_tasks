require("dotenv").config();
const express = require("express");
const pool = require("./db");

const app = express();
app.use(express.json());

app.get("/events", async (req, res) => {
  const { rows } = await pool.query("SELECT * FROM events ORDER BY date");
  res.json(rows);
});

app.listen(process.env.PORT || 3000, () => console.log("Server running 🚀"));
