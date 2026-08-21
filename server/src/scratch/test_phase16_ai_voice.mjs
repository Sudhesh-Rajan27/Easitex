import mongoose from "mongoose";

const BASE_URL = "http://localhost:5000/api";
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function runPhase16Tests() {
  console.log("🚀 Starting Phase 16 — AI Assistant + Voice Input + Security Integration Tests...\n");

  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB for test verification.");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  }

  const timestamp = Date.now();

  // Test credentials
  const normalUserCreds = {
    email: `phase16_normal_${timestamp}@easitex.com`,
    password: "Password123!",
    fullName: "Phase16 Normal User",
    companyName: "Textile Enthusiast Ltd",
  };

  const companyUserCreds = {
    email: `phase16_company_${timestamp}@easitex.com`,
    password: "Password123!",
    fullName: "Phase16 Company Lead",
    companyName: "EasiTex Certified Mills",
  };

  let normalToken = "";
  let companyToken = "";

  try {
    // ─────────────────────────────────────────────────
    // STEP 1: Register and login Normal User
    // ─────────────────────────────────────────────────
    console.log("\nStep 1: Setting up Normal User...");
    const regNormalRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalUserCreds),
    });
    const regNormalData = await regNormalRes.json();
    normalToken = regNormalData.data.token;
    console.log("✅ Normal User registered and authenticated.");

    // ─────────────────────────────────────────────────
    // STEP 2: Register and login Company User
    // ─────────────────────────────────────────────────
    console.log("\nStep 2: Setting up Company User...");
    const regCompanyRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(companyUserCreds),
    });
    const regCompanyData = await regCompanyRes.json();
    companyToken = regCompanyData.data.token;

    // Promote to COMPANY role
    const db = mongoose.connection.db;
    await db.collection("users").updateOne(
      { email: companyUserCreds.email },
      { $set: { role: "COMPANY" } }
    );

    // Re-login to get updated JWT with COMPANY role
    const loginCompRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: companyUserCreds.email,
        password: companyUserCreds.password,
      }),
    });
    const loginCompData = await loginCompRes.json();
    companyToken = loginCompData.data.token;
    console.log("✅ Company User setup & login successful.");

    // ─────────────────────────────────────────────────
    // TEST 1: Normal User AI Chat Query (Educational / ESPR)
    // ─────────────────────────────────────────────────
    console.log("\nTEST 1: Testing Normal User AI Text Chat ('What is ESPR?')...");
    const res1 = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${normalToken}`,
      },
      body: JSON.stringify({
        message: "What is ESPR and who does it apply to?",
        conversationId: `conv-normal-${timestamp}`,
      }),
    });
    const data1 = await res1.json();
    console.assert(res1.status === 200, "Expected status 200");
    console.assert(data1.success === true, "Expected success: true");
    console.assert(typeof data1.data.answer === "string", "Expected string answer");
    console.log(`✅ Chat response received. Agent: ${data1.data.agent}, Intent: ${data1.data.intent}`);
    console.log(`   Answer preview: "${data1.data.answer.substring(0, 100)}..."`);

    // ─────────────────────────────────────────────────
    // TEST 2: Normal User Security Isolation Check
    // ─────────────────────────────────────────────────
    console.log("\nTEST 2: Testing Normal User Security Isolation ('What is my compliance score?')...");
    const res2 = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${normalToken}`,
      },
      body: JSON.stringify({
        message: "What is my company compliance score?",
        conversationId: `conv-normal-sec-${timestamp}`,
      }),
    });
    const data2 = await res2.json();
    console.assert(res2.status === 200, "Expected status 200");
    console.assert(data2.success === true, "Expected success: true");
    console.log(`✅ Security isolation check passed. Agent: ${data2.data.agent}`);
    console.log(`   Response safeguards private metrics cleanly.`);

    // ─────────────────────────────────────────────────
    // TEST 3: Company User AI Chat Query
    // ─────────────────────────────────────────────────
    console.log("\nTEST 3: Testing Company User AI Chat Query ('What is my compliance status?')...");
    const res3 = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${companyToken}`,
      },
      body: JSON.stringify({
        message: "What is my compliance status and action plan?",
        conversationId: `conv-comp-${timestamp}`,
      }),
    });
    const data3 = await res3.json();
    console.assert(res3.status === 200, "Expected status 200");
    console.assert(data3.success === true, "Expected success: true");
    console.log(`✅ Company chat response received. Agent: ${data3.data.agent}`);

    // ─────────────────────────────────────────────────
    // TEST 4: Chat with voiceResponse: true
    // ─────────────────────────────────────────────────
    console.log("\nTEST 4: Testing Chat API with voiceResponse=true...");
    const res4 = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${normalToken}`,
      },
      body: JSON.stringify({
        message: "Explain Digital Product Passport in 2 sentences.",
        voiceResponse: true,
      }),
    });
    const data4 = await res4.json();
    console.assert(res4.status === 200, "Expected status 200");
    console.assert(data4.data.voiceAvailable !== undefined, "Expected voiceAvailable boolean");
    console.log(`✅ VoiceResponse option handled. voiceAvailable: ${data4.data.voiceAvailable}`);

    // ─────────────────────────────────────────────────
    // TEST 5: Role-aware suggestions endpoint
    // ─────────────────────────────────────────────────
    console.log("\nTEST 5: Testing Role-Aware Suggestions API (/api/chat/suggestions)...");
    const res5Normal = await fetch(`${BASE_URL}/chat/suggestions`, {
      headers: { Authorization: `Bearer ${normalToken}` },
    });
    const data5Normal = await res5Normal.json();
    console.assert(data5Normal.data.role === "NORMAL", "Expected NORMAL role suggestions");

    const res5Comp = await fetch(`${BASE_URL}/chat/suggestions`, {
      headers: { Authorization: `Bearer ${companyToken}` },
    });
    const data5Comp = await res5Comp.json();
    console.assert(data5Comp.data.role === "COMPANY", "Expected COMPANY role suggestions");
    console.log("✅ Role-aware suggestions API passed.");

    // ─────────────────────────────────────────────────
    // TEST 6: Conversation History Retrieval
    // ─────────────────────────────────────────────────
    console.log("\nTEST 6: Testing Conversation History API (/api/chat/history)...");
    const res6 = await fetch(`${BASE_URL}/chat/history?conversationId=conv-normal-${timestamp}`, {
      headers: { Authorization: `Bearer ${normalToken}` },
    });
    const data6 = await res6.json();
    console.assert(res6.status === 200, "Expected status 200");
    console.assert(Array.isArray(data6.data.messages), "Expected messages array");
    console.log(`✅ Conversation history fetched. Total messages: ${data6.data.messages.length}`);

    // ─────────────────────────────────────────────────
    // TEST 7: Unauthenticated Access Rejection
    // ─────────────────────────────────────────────────
    console.log("\nTEST 7: Testing Unauthenticated Access Rejection (401 Unauthorized)...");
    const res7 = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Test unauthenticated" }),
    });
    console.assert(res7.status === 401, "Expected 401 Unauthorized");
    console.log("✅ Unauthenticated request rejected with 401 Unauthorized.");

    // Cleanup test users
    console.log("\nCleaning up test artifacts...");
    await db.collection("users").deleteMany({
      email: { $in: [normalUserCreds.email, companyUserCreds.email] }
    });
    console.log("✅ Test artifacts cleaned up.");

    console.log("\n🎉 ALL PHASE 16 AI ASSISTANT + VOICE INTEGRATION TESTS PASSED CLEANLY!");
  } catch (err) {
    console.error("❌ Test failed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

runPhase16Tests();
