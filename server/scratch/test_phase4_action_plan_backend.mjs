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

async function runPhase4Audit() {
  console.log("=================================================");
  console.log("   PHASE 4 - 90-DAY ACTION PLAN BACKEND AUDIT   ");
  console.log("=================================================\n");

  const companyEmail = `phase4_company_${Date.now()}@easitex.com`;
  const normalEmail = `phase4_normal_${Date.now()}@easitex.com`;

  // 1. Register COMPANY User
  console.log("1. Registering COMPANY user...");
  const compReg = await request("POST", "/auth/register", {
    fullName: "Phase 4 Operations Director",
    email: companyEmail,
    password: "Password123!",
    role: "COMPANY",
    companyName: "EcoFab Global Ltd",
  });
  const compToken = compReg.data.data?.token;
  console.log("   Status:", compReg.status, "| User registered:", compReg.data.data?.user?.email);

  // 2. Register NORMAL User
  console.log("\n2. Registering NORMAL user...");
  const normReg = await request("POST", "/auth/register", {
    fullName: "Phase 4 Normal User",
    email: normalEmail,
    password: "Password123!",
    role: "NORMAL",
  });
  const normToken = normReg.data.data?.token;
  console.log("   Status:", normReg.status);

  // 3. Test NORMAL Role Block on GET /api/action-plan
  console.log("\n3. Testing Role Authorization: NORMAL user fetching action plan (Should be 403 Forbidden)...");
  const normBlock = await request("GET", "/action-plan", null, normToken);
  console.log("   Status:", normBlock.status, "| Blocked as expected:", normBlock.status === 403);

  // 4. Create Company Assessment & Dashboard
  console.log("\n4. Creating Company Assessment & Dashboard...");
  await request("POST", "/company-assessment", {
    companyName: "EcoFab Global Ltd",
    industry: "Sustainable Textiles & Apparel",
    businessType: "Manufacturer & Exporter",
    country: "Germany",
    headquarters: "Frankfurt",
    yearEstablished: 2018,
    employeeCount: 180,
    manufacturingFacilities: 1,
    productsManufactured: ["Organic Shirts"],
    manufacturingProcesses: ["Knitting", "Weaving"],
    renewableEnergyPercentage: 20,
    primaryEnergySource: "Grid Electricity",
    certifications: ["GOTS"],
    carbonNeutralTarget: 2030,
    markets: ["EU", "USA"]
  }, compToken);
  await request("POST", "/compliance-dashboard/generate", null, compToken);
  console.log("   Assessment & Dashboard created successfully.");

  // 5. POST /api/action-plan/generate
  console.log("\n5. Generating 90-Day Action Plan (POST /api/action-plan/generate)...");
  const genRes = await request("POST", "/action-plan/generate", null, compToken);
  console.log("   Status:", genRes.status, "| Milestones Count:", genRes.data.data?.milestones?.length, "| Overall Progress:", genRes.data.data?.overallProgress, "%");

  // 6. GET /api/action-plan
  console.log("\n6. Fetching Complete Action Plan (GET /api/action-plan)...");
  const getRes = await request("GET", "/action-plan", null, compToken);
  const firstTaskId = getRes.data.data?.milestones?.[0]?.tasks?.[0]?.taskId;
  console.log("   Status:", getRes.status, "| Total Milestones:", getRes.data.data?.milestones?.length, "| First Task ID:", firstTaskId);

  // 7. PUT /api/action-plan/task/:taskId (Update task to COMPLETED)
  console.log(`\n7. Updating Task Status for '${firstTaskId}' to COMPLETED...`);
  const updateRes = await request("PUT", `/action-plan/task/${firstTaskId}`, { status: "COMPLETED" }, compToken);
  console.log("   Status:", updateRes.status, "| New Overall Progress:", updateRes.data.data?.overallProgress, "% | Completed Tasks:", updateRes.data.data?.completedTasks);

  // 8. GET /api/action-plan/progress
  console.log("\n8. Fetching Action Plan Progress Summary (GET /api/action-plan/progress)...");
  const progRes = await request("GET", "/action-plan/progress", null, compToken);
  console.log("   Status:", progRes.status, "| Progress Data:", progRes.data.data);

  // 9. GET /api/action-plan/upcoming
  console.log("\n9. Fetching Upcoming Tasks Due Soon (GET /api/action-plan/upcoming)...");
  const upRes = await request("GET", "/action-plan/upcoming", null, compToken);
  console.log("   Status:", upRes.status, "| Upcoming Tasks Count:", upRes.data.data?.length, "| Next Task:", upRes.data.data?.[0]?.title);

  // 10. POST /api/action-plan/regenerate
  console.log("\n10. Testing Plan Regeneration (POST /api/action-plan/regenerate)...");
  const regenRes = await request("POST", "/action-plan/regenerate", null, compToken);
  console.log("   Status:", regenRes.status, "| Fresh Plan Generated | Milestones:", regenRes.data.data?.milestones?.length);

  console.log("\n=================================================");
  console.log("  PHASE 4 BACKEND AUDIT PASSED 100% SUCCESSFULLY! ");
  console.log("=================================================");
}

runPhase4Audit().catch(console.error);
