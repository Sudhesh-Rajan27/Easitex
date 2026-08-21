import mongoose from "mongoose";
import Regulation from "../modules/regulation/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  const res = await Regulation.updateMany(
    { $or: [{ publicationStatus: "DRAFT" }, { publicationStatus: { $exists: false } }] },
    { $set: { publicationStatus: "PUBLISHED" } }
  );

  console.log(`✅ Successfully published ${res.modifiedCount} regulation(s)!`);
  process.exit(0);
}

run().catch((err) => {
  console.error("Error publishing drafts:", err);
  process.exit(1);
});
