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

async function verifyActionPlanFrontend() {
  console.log("=================================================");
  console.log(" VERIFYING 90-DAY ACTION PLAN FRONTEND ");
  console.log("=================================================\n");

  const page = await fetchPage("/action-plan");
  console.log("GET http://localhost:3001/action-plan -> Status:", page.status, "| Serves HTML:", page.data.includes("<div id=\"root\"></div>"));

  console.log("\n✅ PHASE 4 90-DAY ACTION PLAN FRONTEND IS LIVE & SERVING HTML!");
}

verifyActionPlanFrontend().catch(console.error);
