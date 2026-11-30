
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { db, ready } = require("./database/db");
const recipesRouter = require("./routes/recipes");

const app = express();
const PORT = process.env.PORT || 3000;

// Configure middleware
app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
}));

app.use(express.json({ limit: "10kb" }));

// Register recipe routes
app.use("/api/recipes", recipesRouter);

// Health check endpoint
app.get("/api/health", async (req, res) => {
  try {
    await ready;

    res.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      database: "disconnected",
    });
  }
});

// Handle unknown API endpoints
app.use((req, res) => {
  res.status(404).json({
    error: "API endpoint not found.",
  });
});

// Start the server after database initialization
async function startServer() {
  try {
    await ready;

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();