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

async function run() {
  const page = await fetchPage("/compliance-assessment");
  console.log("Status:", page.status);
  console.log("Serves HTML:", page.data.includes("<div id=\"root\"></div>"));
}

run().catch(console.error);
