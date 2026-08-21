import http from "http";
import mongoose from "mongoose";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

function fetchUrl(urlStr) {
  return new Promise((resolve, reject) => {
    http.get(urlStr, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    }).on("error", reject);
  });
}

async function testPublicLive() {
  const conn = await mongoose.connect(MONGO_URI, { dbName: "test" });
  const col = conn.connection.db.collection("digital_product_passports");
  const latestDoc = await col.findOne({}, { sort: { createdAt: -1 } });

  if (!latestDoc) {
    console.log("No passport found in DB.");
    await mongoose.disconnect();
    return;
  }

  const passNum = latestDoc.passportNumber;
  console.log("Found Passport Number in MongoDB Atlas:", passNum);

  const res1 = await fetchUrl(`http://localhost:5000/public/passport/${passNum}`);
  console.log(`\n1. GET http://localhost:5000/public/passport/${passNum} -> Status:`, res1.status, "| Msg:", res1.data.message);

  const res2 = await fetchUrl(`http://localhost:5000/api/dpp/public/${passNum}`);
  console.log(`\n2. GET http://localhost:5000/api/dpp/public/${passNum} -> Status:`, res2.status, "| Msg:", res2.data.message);
  if (res2.data.data) {
    console.log("   Product Name:", res2.data.data.productName);
    console.log("   Brand:", res2.data.data.brand);
    console.log("   Carbon Footprint:", res2.data.data.sustainabilityMetrics?.carbonFootprint, "kg CO2e");
  }

  await mongoose.disconnect();
}

testPublicLive().catch(console.error);
