import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  const targetEmail = "admin@easitex.com";
  const newPassword = "Admin@12345";

  // Hash password ONCE manually with 12 rounds
  const singleHash = await bcrypt.hash(newPassword, 12);

  // Use updateOne to bypass Mongoose pre-save double-hashing hook
  const result = await User.updateOne(
    { email: /admin@easitex\.com/i },
    {
      $set: {
        password: singleHash,
        role: "ADMIN",
        canContribute: true,
        isEmailVerified: true,
      },
    }
  );

  console.log(`✅ MongoDB update result:`, result);

  // Fetch updated user WITH +password select
  const user = await User.findOne({ email: /admin@easitex\.com/i }).select("+password");
  if (user) {
    const isMatch = await user.comparePassword(newPassword);
    console.log(`🧪 Testing comparePassword('${newPassword}') result:`, isMatch);

    if (isMatch) {
      console.log(`🎉 SUCCESS! Login credentials for email: '${user.email}' and password: '${newPassword}' are 100% VERIFIED!`);
    } else {
      console.error("❌ Test match failed!");
    }
  }

  process.exit(0);
}

run().catch((err) => {
  console.error("Error setting admin password:", err);
  process.exit(1);
});
