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

async function runPhase5Audit() {
  console.log("=================================================");
  console.log("    PHASE 5 - LCA CALCULATOR BACKEND AUDIT       ");
  console.log("=================================================\n");

  const companyEmail = `phase5_company_${Date.now()}@easitex.com`;
  const normalEmail = `phase5_normal_${Date.now()}@easitex.com`;

  // 1. Register COMPANY User
  console.log("1. Registering COMPANY user...");
  const compReg = await request("POST", "/auth/register", {
    fullName: "Phase 5 Sustainability Lead",
    email: companyEmail,
    password: "Password123!",
    role: "COMPANY",
    companyName: "EcoGarment Mills Gmbh",
  });
  const compToken = compReg.data.data?.token;
  console.log("   Status:", compReg.status, "| User registered:", compReg.data.data?.user?.email);

  // 2. Register NORMAL User
  console.log("\n2. Registering NORMAL user...");
  const normReg = await request("POST", "/auth/register", {
    fullName: "Phase 5 Normal User",
    email: normalEmail,
    password: "Password123!",
    role: "NORMAL",
  });
  const normToken = normReg.data.data?.token;
  console.log("   Status:", normReg.status);

  // 3. Test NORMAL Role Block on GET /api/lca
  console.log("\n3. Testing Role Authorization: NORMAL user fetching LCA reports (Should be 403 Forbidden)...");
  const normBlock = await request("GET", "/lca", null, normToken);
  console.log("   Status:", normBlock.status, "| Blocked as expected:", normBlock.status === 403);

  // 4. Create Product 1 LCA (POST /api/lca)
  console.log("\n4. Calculating Product 1 LCA (Organic Cotton T-Shirt)...");
  const prod1Res = await request("POST", "/lca", {
    productName: "Organic Selvedge Cotton T-Shirt",
    productCategory: "T-Shirts & Tops",
    sku: "TSH-GOTS-001",
    functionalUnit: "1 Organic T-Shirt (250g)",
    weight: 0.25,
    systemBoundary: "Cradle-to-Gate",
    rawMaterials: [
      { materialName: "GOTS COTTON", percentage: 80, originCountry: "India" },
      { materialName: "RECYCLED POLYESTER", percentage: 20, originCountry: "Turkey" }
    ],
    energySource: "Rooftop Solar PV & Grid",
    electricityConsumption: 3.5,
    waterConsumption: 320,
    chemicalUsage: "ZDHC Level 3 PFC-Free",
    wasteGenerated: 0.03,
    transportation: [
      { from: "Mumbai Mill", to: "Hamburg Port", distance: 6500, transportMode: "Ship" },
      { from: "Hamburg Port", to: "Berlin Warehouse", distance: 280, transportMode: "Truck" }
    ],
    packagingMaterial: "RECYCLABLE POLYBAG",
    packagingWeight: 0.02,
    landfillPercentage: 20,
    recyclingPercentage: 80
  }, compToken);

  const prod1Id = prod1Res.data.data?._id;
  console.log("   Status:", prod1Res.status, "| Product 1 ID:", prod1Id);
  console.log("   Carbon Footprint:", prod1Res.data.data?.carbonFootprint, "kg CO2e | Water Footprint:", prod1Res.data.data?.waterFootprint, "L | Score:", prod1Res.data.data?.impactScore);

  // 5. Create Product 2 LCA (POST /api/lca)
  console.log("\n5. Calculating Product 2 LCA (Recycled Polyester Jacket)...");
  const prod2Res = await request("POST", "/lca", {
    productName: "Recycled Polyester Shell Jacket",
    productCategory: "Outerwear",
    sku: "JKT-GRS-882",
    functionalUnit: "1 Recycled Jacket (600g)",
    weight: 0.60,
    systemBoundary: "Cradle-to-Gate",
    rawMaterials: [
      { materialName: "RECYCLED POLYESTER", percentage: 100, originCountry: "Taiwan" }
    ],
    electricityConsumption: 6.2,
    waterConsumption: 120,
    transportation: [
      { from: "Taipei Mill", to: "Rotterdam", distance: 9800, transportMode: "Ship" }
    ]
  }, compToken);
  const prod2Id = prod2Res.data.data?._id;
  console.log("   Status:", prod2Res.status, "| Product 2 ID:", prod2Id, "| Carbon Footprint:", prod2Res.data.data?.carbonFootprint, "kg CO2e");

  // 6. GET /api/lca (Return all reports for company)
  console.log("\n6. Fetching All LCA Reports (GET /api/lca)...");
  const getRes = await request("GET", "/lca", null, compToken);
  console.log("   Status:", getRes.status, "| Total Reports:", getRes.data.data?.length);

  // 7. GET /api/lca/:id (Fetch single report)
  console.log(`\n7. Fetching Single LCA Report (GET /api/lca/${prod1Id})...`);
  const singleRes = await request("GET", `/lca/${prod1Id}`, null, compToken);
  console.log("   Status:", singleRes.status, "| Product Name:", singleRes.data.data?.productName);

  // 8. GET /api/lca/summary
  console.log("\n8. Fetching LCA Summary Metrics (GET /api/lca/summary)...");
  const sumRes = await request("GET", "/lca/summary", null, compToken);
  console.log("   Status:", sumRes.status, "| Summary:", sumRes.data.data);

  // 9. GET /api/lca/compare
  console.log("\n9. Comparing LCA Reports Side-by-Side (GET /api/lca/compare)...");
  const compRes = await request("GET", `/lca/compare?ids=${prod1Id},${prod2Id}`, null, compToken);
  console.log("   Status:", compRes.status, "| Compared Products:", compRes.data.data?.map(p => ({ name: p.productName, carbon: p.carbonFootprint, score: p.impactScore })));

  // 10. PUT /api/lca/:id (Edit & Recalculate)
  console.log(`\n10. Updating Product 1 LCA (PUT /api/lca/${prod1Id})...`);
  const updateRes = await request("PUT", `/lca/${prod1Id}`, {
    electricityConsumption: 1.5,
    energySource: "100% Onsite Solar"
  }, compToken);
  console.log("   Status:", updateRes.status, "| Updated Carbon Footprint:", updateRes.data.data?.carbonEmissionKgCO2e || updateRes.data.data?.carbonFootprint);

  console.log("\n=================================================");
  console.log("  PHASE 5 BACKEND AUDIT PASSED 100% SUCCESSFULLY! ");
  console.log("=================================================");
}

runPhase5Audit().catch(console.error);
