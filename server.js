const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json({ limit: "256kb" }));
app.use(express.static("public"));

const platforms = [
  "Pocket Option",
  "ExpertOption",
  "IQ Option",
  "Pocket Broker"
];

// EMA calculation
function ema(values, period) {
  if (values.length < period) return null;

  const multiplier = 2 / (period + 1);

  let result =
    values.slice(0, period).reduce((sum, value) => sum + value, 0) / period;

  for (let i = period; i < values.length; i++) {
    result = (values[i] - result) * multiplier + result;
  }

  return result;
}

// RSI calculation
function rsi(values, period = 14) {
  if (values.length <= period) return null;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = values[i] - values[i - 1];

    if (change > 0) gains += change;
    else losses -= change;
  }

  let averageGain = gains / period;
  let averageLoss = losses / period;

  for (let i = period + 1; i < values.length; i++) {
    const change = values[i] - values[i - 1];

    averageGain =
      (averageGain * (period - 1) + Math.max(change, 0)) / period;

    averageLoss =
      (averageLoss * (period - 1) + Math.max(-change, 0)) / period;
  }

  if (averageLoss === 0) return 100;

  const rs = averageGain / averageLoss;

  return 100 - 100 / (1 + rs);
}

// MACD calculation
function macd(values) {
  if (values.length < 35) return null;

  const fast = ema(values, 12);
  const slow = ema(values, 26);

  if (fast === null || slow === null) return null;

  return {
    macd: Number((fast - slow).toFixed(8))
  };
}

// Main API
app.get("/", (req, res) => {
  res.json({
    name: "BLACKSTONE X",
    owner: "DC SIDIBE",
    status: "online",
    version: "1.1.0",
    message: "Analysis backend is running",
    execution: "disabled"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    name: "BLACKSTONE X",
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Broker status
app.get("/api/platforms", (req, res) => {
  res.json({
    platforms: platforms.map(name => ({
      name,
      connection: "not_connected",
      trading: "disabled"
    }))
  });
});

// Integration status
app.get("/api/integrations", (req, res) => {
  res.json({
    executionEnabled: false,
    integrations: platforms.map(name => ({
      name,
      officialApiVerified: false,
      connected: false,
      execution: "disabled"
    })),
    message: "Official broker integration must be verified first."
  });
});

// Read-only market analysis
app.post("/api/analysis/candles", (req, res) => {
  const { symbol, timeframe, candles } = req.body || {};

  if (!Array.isArray(candles) ||
      candles.length < 60 ||
      candles.length > 1000) {
    return res.status(400).json({
      error: "Provide between 60 and 1000 candles."
    });
  }

  const closes = candles.map(candle =>
    Number(candle && candle.close)
  );

  if (closes.some(value =>
      !Number.isFinite(value) || value <= 0)) {
    return res.status(400).json({
      error: "Every candle must have a valid positive close price."
    });
  }

  const ema20 = ema(closes, 20);
  const ema50 = ema(closes, 50);
  const rsi14 = rsi(closes, 14);
  const macdValue = macd(closes);

  let marketBias = "neutral";

  if (ema20 > ema50 && rsi14 >= 50) {
    marketBias = "bullish";
  }

  if (ema20 < ema50 && rsi14 <= 50) {
    marketBias = "bearish";
  }

  let momentum = "neutral";

  if (rsi14 >= 60) {
    momentum = "stronger_upward";
  } else if (rsi14 <= 40) {
    momentum = "stronger_downward";
  }

  res.json({
    system: "BLACKSTONE X",
    owner: "DC SIDIBE",
    source: "caller_supplied_candles",

    symbol: typeof symbol === "string"
      ? symbol.slice(0, 40)
      : "unspecified",

    timeframe: typeof timeframe === "string"
      ? timeframe.slice(0, 20)
      : "unspecified",

    candleCount: closes.length,

    indicators: {
      ema20: Number(ema20.toFixed(8)),
      ema50: Number(ema50.toFixed(8)),
      rsi14: Number(rsi14.toFixed(4)),
      macd: macdValue
    },

    assessment: {
      marketBias,
      momentum,
      tradeSignal: null
    },

    execution: "disabled",

    disclaimer:
      "Analysis only. No broker connection or trade execution."
  });
});

// Unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    error: "API endpoint not found"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `BLACKSTONE X running on port ${PORT}`
  );
});
