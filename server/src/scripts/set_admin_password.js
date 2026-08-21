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

  let user = await User.findOne({ email: /admin@easitex\.com/i });

  if (!user) {
    console.log(`User ${targetEmail} not found. Creating user with role ADMIN...`);
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user = await User.create({
      fullName: "Admin",
      email: targetEmail,
      password: hashedPassword,
      role: "ADMIN",
      canContribute: true,
      isEmailVerified: true,
    });
    console.log(`✅ Created admin user: ${user.email} with password: ${newPassword}`);
  } else {
    console.log(`Updating password for ${user.email}...`);
    user.password = await bcrypt.hash(newPassword, 10);
    user.role = "ADMIN";
    user.canContribute = true;
    user.isEmailVerified = true;
    await user.save();
    console.log(`✅ Password successfully updated for ${user.email} to: ${newPassword}`);
  }

  process.exit(0);
}

run().catch((err) => {
  console.error("Error setting admin password:", err);
  process.exit(1);
});
