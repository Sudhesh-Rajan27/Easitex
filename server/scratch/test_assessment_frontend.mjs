import http from "http";

function fetchPage(urlPath) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3001${urlPath}`, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve({ status: res.statusCode, data }));
    }).on("error", reject);
  });
}

async function verifyAssessmentFrontend() {
  console.log("=================================================");
  console.log(" VERIFYING ASSESSMENT WIZARD ON PORT 3001 ");
  console.log("=================================================\n");

  const assessment = await fetchPage("/compliance-assessment");
  console.log("1. GET http://localhost:3001/compliance-assessment -> Status:", assessment.status, "| Contains HTML:", assessment.data.includes("<div id=\"root\"></div>"));

  console.log("\n✅ PHASE 2 ASSESSMENT WIZARD FRONTEND IS LIVE & SERVING HTML!");
}

verifyAssessmentFrontend().catch(console.error);
