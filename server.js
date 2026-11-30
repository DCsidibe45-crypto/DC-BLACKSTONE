const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());

// Serve BLACKSTONE website
app.use(express.static("public"));

const platforms = [
  "Pocket Option",
  "ExpertOption",
  "IQ Option",
  "Pocket Broker"
];

app.get("/api/health", (req, res) => {
  res.json({
    name: "BLACKSTONE",
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get("/api/platforms", (req, res) => {
  res.json({
    platforms: platforms.map(name => ({
      name,
      connection: "not_connected",
      trading: "disabled"
    }))
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`BLACKSTONE running on port ${PORT}`);
});
