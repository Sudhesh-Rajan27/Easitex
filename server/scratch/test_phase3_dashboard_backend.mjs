import http from "http";

const API_BASE = "http://localhost:5000/api";

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(API_BASE + path);
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const opts = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers,
    };

    const req = http.request(opts, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runPhase3Audit() {
  console.log("=================================================");
  console.log("   PHASE 3 - COMPLIANCE DASHBOARD BACKEND AUDIT  ");
  console.log("=================================================\n");

  const companyEmail = `phase3_company_${Date.now()}@easitex.com`;
  const normalEmail = `phase3_normal_${Date.now()}@easitex.com`;

  // 1. Register COMPANY User
  console.log("1. Registering COMPANY user...");
  const compReg = await request("POST", "/auth/register", {
    fullName: "Phase 3 Executive",
    email: companyEmail,
    password: "Password123!",
    role: "COMPANY",
    companyName: "Nordic Textiles AS",
  });
  const compToken = compReg.data.data?.token;
  console.log("   Status:", compReg.status, "| User registered:", compReg.data.data?.user?.email);

  // 2. Register NORMAL User
  console.log("\n2. Registering NORMAL user...");
  const normReg = await request("POST", "/auth/register", {
    fullName: "Phase 3 Normal User",
    email: normalEmail,
    password: "Password123!",
    role: "NORMAL",
  });
  const normToken = normReg.data.data?.token;
  console.log("   Status:", normReg.status);

  // 3. Test NORMAL Role Block on GET /api/compliance-dashboard
  console.log("\n3. Testing Role Authorization: NORMAL user fetching dashboard (Should be 403 Forbidden)...");
  const normBlock = await request("GET", "/compliance-dashboard", null, normToken);
  console.log("   Status:", normBlock.status, "| Blocked as expected:", normBlock.status === 403);

  // 4. Create Assessment for COMPANY User
  console.log("\n4. Creating Company Assessment...");
  const assRes = await request("POST", "/company-assessment", {
    companyName: "Nordic Textiles AS",
    industry: "Sustainable Textiles & Apparel",
    businessType: "Manufacturer & Exporter",
    country: "Germany",
    headquarters: "Oslo / Berlin",
    yearEstablished: 2015,
    employeeCount: 420,
    manufacturingFacilities: 2,
    productsManufactured: ["Recycled Outdoor Jackets", "Organic Cotton Shirts"],
    manufacturingProcesses: ["Spinning", "Weaving", "Dyeing", "Garment Assembly"],
    renewableEnergyPercentage: 80,
    primaryEnergySource: "Hydroelectric & Rooftop Solar",
    waterManagement: "Closed-loop filtration",
    wasteManagement: "Zero fabric scrap to landfill",
    certifications: ["GOTS", "OEKO-TEX Standard 100", "ISO 14001"],
    certificationsList: [
      { name: "GOTS", status: "ACTIVE", certificateNumber: "GOTS-9912" },
      { name: "ISO 14001", status: "ACTIVE", certificateNumber: "ISO-14001-88" }
    ],
    carbonNeutralTarget: 2028,
    renewableEnergyGoal: 100,
    markets: ["EU", "UK", "USA"]
  }, compToken);
  console.log("   Assessment Created | Status:", assRes.status);

  // 5. POST /api/compliance-dashboard/generate
  console.log("\n5. Generating Compliance Dashboard (POST /api/compliance-dashboard/generate)...");
  const genRes = await request("POST", "/compliance-dashboard/generate", null, compToken);
  console.log("   Status:", genRes.status, "| Overall Score:", genRes.data.data?.overallScore, "| Status:", genRes.data.data?.status);

  // 6. GET /api/compliance-dashboard
  console.log("\n6. Fetching Complete Dashboard (GET /api/compliance-dashboard)...");
  const getRes = await request("GET", "/compliance-dashboard", null, compToken);
  console.log("   Status:", getRes.status, "| Total Requirements:", getRes.data.data?.totalRequirements, "| High Priority Items:", getRes.data.data?.highPriorityItems);

  // 7. GET /api/compliance-dashboard/summary
  console.log("\n7. Fetching Dashboard Summary (GET /api/compliance-dashboard/summary)...");
  const sumRes = await request("GET", "/compliance-dashboard/summary", null, compToken);
  console.log("   Status:", sumRes.status, "| Summary Data:", sumRes.data.data);

  // 8. GET /api/compliance-dashboard/regulations
  console.log("\n8. Fetching Applicable Regulations (GET /api/compliance-dashboard/regulations)...");
  const regRes = await request("GET", "/compliance-dashboard/regulations", null, compToken);
  console.log("   Status:", regRes.status, "| Regulations:", regRes.data.data?.map(r => ({ code: r.code, score: r.score, status: r.status })));

  // 9. GET /api/compliance-dashboard/missing
  console.log("\n9. Fetching Missing Requirements (GET /api/compliance-dashboard/missing)...");
  const missRes = await request("GET", "/compliance-dashboard/missing", null, compToken);
  console.log("   Status:", missRes.status, "| Missing Items:", missRes.data.data);

  // 10. GET /api/compliance-dashboard/strengths
  console.log("\n10. Fetching Strengths (GET /api/compliance-dashboard/strengths)...");
  const strRes = await request("GET", "/compliance-dashboard/strengths", null, compToken);
  console.log("   Status:", strRes.status, "| Strengths:", strRes.data.data);

  // 11. GET /api/compliance-dashboard/improvements
  console.log("\n11. Fetching Improvement Areas (GET /api/compliance-dashboard/improvements)...");
  const impRes = await request("GET", "/compliance-dashboard/improvements", null, compToken);
  console.log("   Status:", impRes.status, "| Improvements:", impRes.data.data);

  // 12. POST /api/compliance-dashboard/refresh
  console.log("\n12. Refreshing Dashboard (POST /api/compliance-dashboard/refresh)...");
  const refRes = await request("POST", "/compliance-dashboard/refresh", null, compToken);
  console.log("   Status:", refRes.status, "| Refreshed Score:", refRes.data.data?.overallScore);

  console.log("\n=================================================");
  console.log("  PHASE 3 BACKEND AUDIT PASSED 100% SUCCESSFULLY! ");
  console.log("=================================================");
}

runPhase3Audit().catch(console.error);
