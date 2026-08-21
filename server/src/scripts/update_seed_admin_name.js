import mongoose from "mongoose";
import User from "../models/User.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  // Update User full name from "Seed Admin" to "Admin"
  const result = await User.updateMany(
    { $or: [{ fullName: /Seed Admin/i }, { _id: "65f1a2b3c4d5e6f7a8b9c0d1" }] },
    { $set: { fullName: "Admin" } }
  );

  console.log(`✅ Updated ${result.modifiedCount} user record(s) to fullName: "Admin"!`);
  process.exit(0);
}

run().catch((err) => {
  console.error("Error updating user name:", err);
  process.exit(1);
});
