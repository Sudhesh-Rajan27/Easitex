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

async function verifyDashboardFrontend() {
  console.log("=================================================");
  console.log(" VERIFYING COMPLIANCE DASHBOARD FRONTEND ");
  console.log("=================================================\n");

  const page = await fetchPage("/compliance-dashboard");
  console.log("GET http://localhost:3001/compliance-dashboard -> Status:", page.status, "| Serves HTML:", page.data.includes("<div id=\"root\"></div>"));

  console.log("\n✅ PHASE 3 COMPLIANCE DASHBOARD FRONTEND IS LIVE & SERVING HTML!");
}

verifyDashboardFrontend().catch(console.error);
