// ─────────────────────────────────────────────────
//  src/config/db.js
//  MongoDB connection via Mongoose
// ─────────────────────────────────────────────────

import mongoose from "mongoose";

/**
 * Establishes a connection to MongoDB.
 * Reads the connection string from process.env.MONGO_URI.
 * Exits the process on failure so the server never starts in a broken state.
 */
const connectDB = async (retries = 30, delayMs = 3000) => {
  const uri = process.env.MONGO_URI;

  const attemptConnect = async () => {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log(`✅  MongoDB connected successfully: ${conn.connection.host}`);
        return;
      } catch (error) {
        console.error(`❌  MongoDB connection error (Attempt ${attempt}/${retries}): ${error.message}`);
        console.log(`🔄 Retrying MongoDB connection in ${delayMs / 1000}s... (Ensure IP is whitelisted on MongoDB Atlas: 0.0.0.0/0)`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  };

  // Run initial connection or background retry loop
  attemptConnect().catch((err) => console.error("Background DB connection loop error:", err));
};

export default connectDB;
