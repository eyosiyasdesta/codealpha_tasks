const crypto = require("crypto");
const pool = require("./db");
require("dotenv").config();
const express = require("express");
const app = express();
app.use(express.json());

app.use(express.static("public"));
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
// GET /:code endpoint to redirect to the original URL
app.get("/:code", async (req, res) => {
  const [rows] = await pool.query("SELECT long_url FROM urls WHERE code = ?", [
    req.params.code,
  ]);

  if (rows.length === 0) {
    return res.status(404).json({ error: "short link not found" });
  }

  res.redirect(rows[0].long_url);
});
app.use((err, req, res, next) => {
  console.error(err); // details for YOU
  res.status(500).json({ error: "something went wrong" });
});
app.listen(process.env.PORT, () => {
  console.log("Server is running on port " + process.env.PORT);
});
