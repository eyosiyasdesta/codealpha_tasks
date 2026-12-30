const crypto = require("crypto");
const pool = require("./db");
require("dotenv").config();
const express = require("express");
const app = express();
app.use(express.json());

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (error) {
    return false;
  }
}

app.get("/health", (req, res) => {
  // send back JSON: status is "ok"
  res.send({ status: "ok" });
});
app.post("/shorten", async (req, res) => {
  const url = req.body?.url;

  if (!url) {
    return res.status(400).json({ error: "url is required" });
  }
  if (!isValidUrl(url)) {
    return res.status(400).json({ error: "url is invalid" });
  }

  const code = crypto.randomBytes(4).toString("hex");

  await pool.query("INSERT INTO urls (code, long_url) VALUES (?, ?)", [
    code,
    url,
  ]);

  res.status(201).json({ shortUrl: `http://localhost:3000/${code}` });
});
app.listen(process.env.PORT, () => {
  console.log("Server is running on port " + process.env.PORT);
});
