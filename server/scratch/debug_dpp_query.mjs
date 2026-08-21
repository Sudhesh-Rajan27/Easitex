import mongoose from "mongoose";
import DigitalProductPassport from "../src/modules/dpp/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function debugQuery() {
  await mongoose.connect(MONGO_URI, { dbName: "test" });
  console.log("Connected to MongoDB Atlas");

  const passNum = "DPP-2026-999288";

  console.log("Querying by { passportNumber }...");
  try {
    const doc1 = await DigitalProductPassport.findOne({ passportNumber: passNum }).lean();
    console.log("Doc1 Found:", doc1 ? doc1.productName : "NOT FOUND");
  } catch (err) {
    console.error("Doc1 Error:", err.message);
  }

  console.log("Querying by { passportId }...");
  try {
    const doc2 = await DigitalProductPassport.findOne({ passportId: passNum }).lean();
    console.log("Doc2 Found:", doc2 ? doc2.productName : "NOT FOUND");
  } catch (err) {
    console.error("Doc2 Error:", err.message);
  }

  await mongoose.disconnect();
}

debugQuery().catch(console.error);
