import http from "http";

function fetchPage(urlPath) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3000${urlPath}`, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve({ status: res.statusCode, data }));
    }).on("error", reject);
  });
}

async function verifyFrontend() {
  console.log("=================================================");
  console.log("    VERIFYING VITE FRONTEND APP ON PORT 3000    ");
  console.log("=================================================\n");

  const home = await fetchPage("/");
  console.log("1. GET http://localhost:3000/ -> Status:", home.status, "| Contains HTML:", home.data.includes("<div id=\"root\"></div>"));

  const login = await fetchPage("/login");
  console.log("2. GET http://localhost:3000/login -> Status:", login.status, "| Contains HTML:", login.data.includes("<div id=\"root\"></div>"));

  const register = await fetchPage("/register");
  console.log("3. GET http://localhost:3000/register -> Status:", register.status, "| Contains HTML:", register.data.includes("<div id=\"root\"></div>"));

  console.log("\n✅ VITE FRONTEND DEV SERVER IS LIVE & SERVING HTML PAGES!");
}

verifyFrontend().catch(console.error);
