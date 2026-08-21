import mongoose from "mongoose";
import DigitalProductPassport from "../src/modules/dpp/model.js";
import { getPublicPassport } from "../src/modules/dpp/service.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function testGetPublic() {
  await mongoose.connect(MONGO_URI, { dbName: "test" });
  console.log("Connected to MongoDB Atlas");

  const latest = await DigitalProductPassport.findOne({}).sort({ createdAt: -1 }).lean();
  const passNum = "DPP-2026-779950";
  console.log("Latest Passport:", latest?.passportNumber, "| ID:", latest?._id);

  try {
    const pub = await getPublicPassport(passNum);
    console.log("SUCCESS! Public Passport fetched:");
    console.log("Product Name:", pub.productName);
    console.log("Brand:", pub.brand);
    console.log("Carbon Footprint:", pub.sustainabilityMetrics.carbonFootprint, "kg CO2e");
  } catch (err) {
    console.error("FAILED! Error:", err.name, err.message, err.stack);
  }

  await mongoose.disconnect();
}

testGetPublic().catch(console.error);
