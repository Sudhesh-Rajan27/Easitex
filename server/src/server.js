// ─────────────────────────────────────────────────
//  src/server.js
//  Entry point — boots the Express server
// ─────────────────────────────────────────────────

import "dotenv/config"; // Must be first — loads .env into process.env

import app from "./app.js";
import connectDB from "./config/db.js";

// ─────────────────────────────────────────────────
//  Bootstrap
// ─────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // 1. Establish database connection before accepting requests
  await connectDB();

  // 2. Start listening
  app.listen(PORT, () => {
    console.log(
      `🚀  EasiTex server running on port ${PORT} [${process.env.NODE_ENV || "development"}]`
    );
    console.log(`📡  API base URL: http://localhost:${PORT}/api`);
  });
};

// ── Unhandled rejection safety net ───────────────
process.on("unhandledRejection", (reason) => {
  console.error("💥  Unhandled Rejection:", reason);
  process.exit(1);
});

startServer();
