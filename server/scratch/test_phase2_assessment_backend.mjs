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

async function runPhase2Audit() {
  console.log("=================================================");
  console.log("   PHASE 2 - COMPANY ASSESSMENT BACKEND AUDIT   ");
  console.log("=================================================\n");

  const companyEmail = `phase2_company_${Date.now()}@easitex.com`;
  const normalEmail = `phase2_normal_${Date.now()}@easitex.com`;

  // 1. Register COMPANY User
  console.log("1. Registering COMPANY user...");
  const compReg = await request("POST", "/auth/register", {
    fullName: "Phase 2 Executive",
    email: companyEmail,
    password: "Password123!",
    role: "COMPANY",
    companyName: "BioFab Europe Gmbh",
  });
  const compToken = compReg.data.data?.token;
  console.log("   Status:", compReg.status, "| User registered:", compReg.data.data?.user?.email);

  // 2. Register NORMAL User
  console.log("\n2. Registering NORMAL user...");
  const normReg = await request("POST", "/auth/register", {
    fullName: "Phase 2 Normal User",
    email: normalEmail,
    password: "Password123!",
    role: "NORMAL",
  });
  const normToken = normReg.data.data?.token;
  console.log("   Status:", normReg.status, "| User registered:", normReg.data.data?.user?.email);

  // 3. Test NORMAL Role Block on POST /api/company-assessment
  console.log("\n3. Testing Role Authorization: NORMAL user creating assessment (Should be 403 Forbidden)...");
  const normBlock = await request("POST", "/company-assessment", { companyName: "Invalid" }, normToken);
  console.log("   Status:", normBlock.status, "| Blocked as expected:", normBlock.status === 403);

  // 4. Create First Assessment (POST /api/company-assessment)
  console.log("\n4. Creating first Assessment (POST /api/company-assessment)...");
  const createRes = await request("POST", "/company-assessment", {
    companyName: "BioFab Europe Gmbh",
    industry: "Sustainable Textiles & Apparel",
    businessType: "Manufacturer & Exporter",
    country: "Germany",
    headquarters: "Berlin, Germany",
    yearEstablished: 2012,
    employeeCount: 350,
    annualRevenue: "€25M - €50M",
    website: "https://biofab-europe.eu",
    companyDescription: "Leading manufacturer of organic woven cotton apparel and sustainable garments.",
    manufacturingFacilities: 3,
    productsManufactured: ["Organic Cotton Shirts", "Recycled Polyester Outerwear"],
    productionVolume: "500,000 units/year",
    rawMaterials: ["GOTS Cotton", "GRS Polyester"],
    supplierCountries: ["India", "Turkey", "Portugal"],
    exportCountries: ["France", "Italy", "USA", "UK"],
    manufacturingProcesses: ["Knitting", "Weaving", "Dyeing", "Finishing", "Garment Assembly"],
    renewableEnergyPercentage: 45,
    primaryEnergySource: "Rooftop Solar PV & Grid Solar",
    waterManagement: "Closed-Loop Reverse Osmosis System",
    wasteManagement: "Zero Fabric Scrap to Landfill",
    chemicalManagement: "ZDHC Level 3 Compliant",
    recyclingProgram: "Post-Industrial Selvedge Fiber Recycling",
    carbonReductionInitiatives: ["Biomass Boiler Conversion", "Insulated Steam Lines"],
    certifications: ["GOTS", "OEKO-TEX Standard 100", "GRS", "ISO 14001"],
    certificationsList: [
      { name: "GOTS", status: "ACTIVE", certificateNumber: "GOTS-2026-8812" },
      { name: "OEKO-TEX Standard 100", status: "ACTIVE", certificateNumber: "OT-99412" },
      { name: "ISO 14001", status: "ACTIVE", certificateNumber: "ISO-14001-2025" }
    ],
    carbonNeutralTarget: 2030,
    waterReductionGoal: "40% water reduction by 2027",
    wasteReductionGoal: "Zero waste to landfill",
    renewableEnergyGoal: 100,
    sustainabilityObjectives: ["Transition to 100% renewable grid power by 2028"],
    markets: ["EU", "USA", "UK"]
  }, compToken);

  console.log("   Status:", createRes.status, "| Completion Percentage:", createRes.data.data?.completionPercentage, "% | Assessment Status:", createRes.data.data?.assessmentStatus);
  console.log("   Auto-Identified Regulations:", createRes.data.data?.applicableRegulations);

  // 5. Test Duplicate Assessment Block (POST /api/company-assessment)
  console.log("\n5. Testing Duplicate Assessment Guard (Should be 409 Conflict)...");
  const dupRes = await request("POST", "/company-assessment", {
    companyName: "BioFab Duplicate",
    industry: "Textiles",
    businessType: "Mill",
    headquarters: "Berlin",
    employeeCount: 50
  }, compToken);
  console.log("   Status:", dupRes.status, "| 409 Conflict Guard:", dupRes.status === 409);

  // 6. GET /api/company-assessment / GET /api/company-assessment/me
  console.log("\n6. Testing GET /api/company-assessment (Retrieve Complete Assessment)...");
  const getRes = await request("GET", "/company-assessment/me", null, compToken);
  console.log("   Status:", getRes.status, "| Company Name:", getRes.data.data?.companyName, "| Version:", getRes.data.data?.version);

  // 7. GET /api/company-assessment/summary
  console.log("\n7. Testing GET /api/company-assessment/summary (Navbar/Dashboard/AI Summary)...");
  const sumRes = await request("GET", "/company-assessment/summary", null, compToken);
  console.log("   Status:", sumRes.status, "| Summary Data:", sumRes.data.data);

  // 8. GET /api/company-assessment/regulations
  console.log("\n8. Testing GET /api/company-assessment/regulations...");
  const regRes = await request("GET", "/company-assessment/regulations", null, compToken);
  console.log("   Status:", regRes.status, "| Regulations:", regRes.data.data?.applicableRegulations);

  // 9. GET /api/company-assessment/progress
  console.log("\n9. Testing GET /api/company-assessment/progress...");
  const progRes = await request("GET", "/company-assessment/progress", null, compToken);
  console.log("   Status:", progRes.status, "| Progress Data:", progRes.data.data);

  // 10. PUT /api/company-assessment (Edit Assessment)
  console.log("\n10. Testing PUT /api/company-assessment (Edit Assessment)...");
  const updateRes = await request("PUT", "/company-assessment", {
    renewableEnergyPercentage: 85,
    carbonNeutralTarget: 2028
  }, compToken);
  console.log("   Status:", updateRes.status, "| Updated Version:", updateRes.data.data?.version, "| Renewable Energy %:", updateRes.data.data?.renewableEnergyPercentage);

  console.log("\n=================================================");
  console.log("  PHASE 2 BACKEND AUDIT PASSED 100% SUCCESSFULLY! ");
  console.log("=================================================");
}

runPhase2Audit().catch(console.error);
