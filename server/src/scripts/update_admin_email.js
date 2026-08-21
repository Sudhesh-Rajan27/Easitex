import mongoose from "mongoose";
import User from "../models/User.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  // Find user admin@easitex.com
  let easitexAdmin = await User.findOne({ email: /admin@easitex\.com/i });

  if (easitexAdmin) {
    console.log("Found admin@easitex.com user! Updating to ADMIN role...");
    easitexAdmin.role = "ADMIN";
    easitexAdmin.canContribute = true;
    easitexAdmin.isEmailVerified = true;
    await easitexAdmin.save();
    console.log("✅ Updated admin@easitex.com to role: 'ADMIN', canContribute: true!");
  }

  // Delete legacy admin@fundraising.com user if present
  const fundraisingUser = await User.findOne({ email: /admin@fundraising\.com/i });
  if (fundraisingUser) {
    await User.deleteOne({ _id: fundraisingUser._id });
    console.log("🗑️ Deleted legacy admin@fundraising.com user record.");
  }

  // Log all existing users with ADMIN role
  const adminUsers = await User.find({ role: "ADMIN" }, "fullName email role canContribute");
  console.log("Current ADMIN Users in MongoDB:", JSON.stringify(adminUsers, null, 2));

  process.exit(0);
}

run().catch((err) => {
  console.error("Error updating admin email:", err);
  process.exit(1);
});
