import mongoose from "mongoose";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function checkActionPlansDB() {
  console.log("=================================================");
  console.log("  CHECKING MONGODB ATLAS ACTION PLAN ENTRIES     ");
  console.log("=================================================\n");

  const conn = await mongoose.connect(MONGO_URI, { dbName: "test" });
  console.log("✅ Connected to MongoDB Atlas");

  const col = conn.connection.db.collection("action_plans");
  const count = await col.countDocuments();
  console.log(`Found ${count} action plan document(s) in 'action_plans' collection.\n`);

  const docs = await col.find({}).sort({ updatedAt: -1, _id: -1 }).limit(5).toArray();

  docs.forEach((doc, idx) => {
    console.log(`--- Action Plan #${idx + 1} ---`);
    console.log(`ID: ${doc._id}`);
    console.log(`User ID: ${doc.userId}`);
    console.log(`Dashboard ID: ${doc.dashboardId}`);
    console.log(`Status: ${doc.status}`);
    console.log(`Overall Progress: ${doc.overallProgress}%`);
    console.log(`Completed Tasks: ${doc.completedTasks}`);
    console.log(`Pending Tasks: ${doc.pendingTasks}`);
    console.log(`Milestones Count: ${doc.milestones?.length}`);

    if (doc.milestones && doc.milestones.length > 0) {
      doc.milestones.forEach((m) => {
        console.log(`  🔹 Milestone '${m.title}' (${m.timeframe}): ${m.tasks?.length} tasks`);
        m.tasks.forEach((t) => {
          console.log(`      - [${t.taskId}] (${t.status}) ${t.title} [Priority: ${t.priority}, Category: ${t.category}, Due: Day ${t.dueDay}]`);
        });
      });
    }
    console.log(`Last Updated At: ${doc.updatedAt || doc.lastUpdated}`);
    console.log("---------------------------------------------\n");
  });

  await mongoose.disconnect();
}

checkActionPlansDB().catch(console.error);
