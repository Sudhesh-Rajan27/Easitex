import mongoose from "mongoose";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function checkDatabase() {
  console.log("=================================================");
  console.log("    CHECKING ALL DATABASES & ASSESSMENTS IN ATLAS ");
  console.log("=================================================\n");

  const conn = await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB Atlas");

  const admin = conn.connection.db.admin();
  const { databases } = await admin.listDatabases();
  console.log("Databases in Cluster:", databases.map(d => d.name));

  for (const dbInfo of databases) {
    if (["admin", "local"].includes(dbInfo.name)) continue;

    const db = conn.connection.useDb(dbInfo.name);
    const collections = await db.db.listCollections().toArray();
    console.log(`\n--- Database: ${dbInfo.name} ---`);
    console.log("Collections:", collections.map(c => c.name));

    for (const c of collections) {
      if (c.name.includes("assessment")) {
        const col = db.collection(c.name);
        const docs = await col.find({}).sort({ updatedAt: -1, _id: -1 }).toArray();
        console.log(`\n📄 Collection '${c.name}' has ${docs.length} document(s):`);
        docs.forEach((doc, idx) => {
          console.log(`  [Doc ${idx + 1}] ID: ${doc._id} | User: ${doc.userId} | Company: ${doc.companyName || 'N/A'} | Status: ${doc.assessmentStatus || doc.status} | Comp %: ${doc.completionPercentage}% | Updated: ${doc.updatedAt || doc.lastUpdatedAt}`);
          console.log(`     Data:`, JSON.stringify({
            companyName: doc.companyName,
            industry: doc.industry,
            country: doc.country,
            certifications: doc.certificationsList || doc.certifications,
            regulations: doc.applicableRegulations
          }, null, 2));
        });
      }
    }
  }

  await mongoose.disconnect();
}

checkDatabase().catch(console.error);
