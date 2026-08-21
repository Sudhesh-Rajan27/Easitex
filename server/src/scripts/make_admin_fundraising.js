import mongoose from "mongoose";
import User from "../models/User.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  // Find user by email admin@easitex.com
  let user = await User.findOne({ email: "admin@easitex.com" });
  if (!user) {
    user = await User.findOne({ email: /admin@easitex\.com/i });
  }

  if (!user) {
    console.log("User admin@easitex.com not found. Listing existing users in MongoDB:");
    const allUsers = await User.find({}, "fullName email role canContribute");
    console.log(JSON.stringify(allUsers, null, 2));
  } else {
    console.log("Found user:", user.email, "Current role:", user.role);
    user.role = "ADMIN";
    user.canContribute = true;
    user.isEmailVerified = true;
    await user.save();
    console.log("✅ Successfully updated admin@easitex.com to role: 'ADMIN', canContribute: true!");
  }

  process.exit(0);
}

run().catch((err) => {
  console.error("Error making user admin:", err);
  process.exit(1);
});
