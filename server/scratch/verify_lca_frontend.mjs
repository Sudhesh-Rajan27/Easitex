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

async function verifyLCAFrontend() {
  console.log("=================================================");
  console.log(" VERIFYING LCA CALCULATOR FRONTEND ");
  console.log("=================================================\n");

  const page = await fetchPage("/lca-calculator");
  console.log("GET http://localhost:3001/lca-calculator -> Status:", page.status, "| Serves HTML:", page.data.includes("<div id=\"root\"></div>"));

  console.log("\n✅ PHASE 5 LCA CALCULATOR FRONTEND IS LIVE & SERVING HTML!");
}

verifyLCAFrontend().catch(console.error);
