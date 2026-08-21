import http from "http";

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

async function testPublic() {
  console.log("=================================================");
  console.log(" TESTING PUBLIC PASSPORT ENDPOINTS               ");
  console.log("=================================================\n");

  const passNum = "DPP-2026-590078";

  // 1. Direct GET http://localhost:5000/public/passport/DPP-2026-590078
  const res1 = await fetchUrl(`http://localhost:5000/public/passport/${passNum}`);
  console.log("1. GET http://localhost:5000/public/passport/" + passNum + " -> Status:", res1.status);
  console.log("   Message:", res1.data.message);
  console.log("   Product:", res1.data.data?.productName);
  console.log("   Carbon:", res1.data.data?.sustainabilityMetrics?.carbonFootprint, "kg CO2e");

  // 2. Direct GET http://localhost:5000/api/dpp/public/DPP-2026-590078
  const res2 = await fetchUrl(`http://localhost:5000/api/dpp/public/${passNum}`);
  console.log("\n2. GET http://localhost:5000/api/dpp/public/" + passNum + " -> Status:", res2.status);
  console.log("   Message:", res2.data.message);
  console.log("   Product:", res2.data.data?.productName);
}

testPublic().catch(console.error);
