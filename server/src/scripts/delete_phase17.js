import mongoose from "mongoose";
import KnowledgeArticle from "../modules/knowledge/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  const result = await KnowledgeArticle.deleteMany({
    $or: [
      { slug: /phase-17/i },
      { title: /1786973234911/i },
      { slug: /1786973234911/i },
      { title: /phase 17/i }
    ]
  });

  console.log(`✅ Successfully deleted ${result.deletedCount} matching Phase 17 / timestamped article(s)!`);
  process.exit(0);
}

run().catch((err) => {
  console.error("Error deleting article:", err);
  process.exit(1);
});
