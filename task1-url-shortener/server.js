require("dotenv").config();
const express = require("express");
const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
  // send back JSON: status is "ok"
  res.send({ status: "ok" });
});
app.post("/shorten", (req, res) => {
  const url = req.body?.url;

  if (!url) {
    return res.status(400).json({ error: "url is required" });
  }

  res.json({ received: url });
});
app.listen(process.env.PORT, () => {
  console.log("Server is running on port " + process.env.PORT);
});
