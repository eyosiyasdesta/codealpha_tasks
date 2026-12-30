const express = require("express");
const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
  // send back JSON: status is "ok"
  res.send({ status: "ok" });
});
app.listen(process.env.DB_PORT, () => {
  console.log("Server is running on port " + process.env.DB_PORT);
});
