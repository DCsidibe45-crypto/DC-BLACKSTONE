const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());

const platforms = [
  "Pocket Option",
  "ExpertOption",
  "IQ Option",
  "Pocket Broker",
  "Deriv"
];

app.get("/", (req, res) => {
  res.json({
    name: "BLACKSTONE",
    status: "online",
    version: "1.0.0",
    message: "Trading engine is running"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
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
