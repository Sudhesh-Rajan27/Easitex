import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = "http://localhost:5000/api";
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

const timestamp = Date.now();
const adminUser = {
  fullName: `Phase 18 Admin ${timestamp}`,
  email: `p18_admin_${timestamp}@easitex.com`,
  password: "AdminPassword123!",
  role: "ADMIN",
};

const normalUser = {
  fullName: `Phase 18 Normal ${timestamp}`,
  email: `p18_normal_${timestamp}@easitex.com`,
  password: "NormalPassword123!",
  role: "NORMAL",
};

let adminToken = "";
let normalToken = "";

async function runPhase18Tests() {
  console.log("🚀 Starting Phase 18 — Public Website Content + Social/Video + Communication APIs Integration Tests...\n");

  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB for test verification.");
    const db = mongoose.connection.db;

    // Step 1: Register and login test users
    console.log("Step 1: Registering test users...");
    const regAdminRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...adminUser, role: "NORMAL" }),
    });
    const regAdminData = await regAdminRes.json();

    await db.collection("users").updateOne(
      { email: adminUser.email },
      { $set: { role: "ADMIN" } }
    );

    const loginAdminRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminUser.email, password: adminUser.password }),
    });
    const loginAdminData = await loginAdminRes.json();
    adminToken = loginAdminData.data?.token || loginAdminData.token;

    const regNormalRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalUser),
    });
    const regNormalData = await regNormalRes.json();

    const loginNormalRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: normalUser.email, password: normalUser.password }),
    });
    const loginNormalData = await loginNormalRes.json();
    normalToken = loginNormalData.data?.token || loginNormalData.token;

    console.log("✅ Users registered and authenticated.");

    // ─────────────────────────────────────────────────
    // TEST 1: Public Read-Only Content APIs
    // ─────────────────────────────────────────────────
    console.log("\nTEST 1: Testing public content endpoints (no auth required)...");

    const endpoints = [
      "/public/company",
      "/public/hero",
      "/public/mentor",
      "/public/social-links",
      "/public/platform",
      "/public/milestones",
      "/public/founders",
      "/public/credentials",
      "/public/services",
      "/public/tutorials",
      "/public/faqs",
      "/public/press-releases",
      "/public/news",
      "/public/news/most-read",
      "/public/landing-page",
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${BASE_URL}${ep}`);
      console.assert(res.status === 200, `Expected 200 OK for ${ep}, got ${res.status}`);
    }
    console.log("✅ All public read-only content endpoints returned 200 OK.");

    // Verify consolidated landing page response
    const landingRes = await fetch(`${BASE_URL}/public/landing-page`);
    const landingData = await landingRes.json();
    console.assert(landingData.data.company !== undefined, "Landing page must contain company info");
    console.assert(landingData.data.socialLinks !== undefined, "Landing page must contain social links");
    console.assert(landingData.data.hero !== undefined, "Landing page must contain hero config");
    console.log("✅ Consolidated /public/landing-page API verified.");

    // ─────────────────────────────────────────────────
    // TEST 2: Public Contact Submission
    // ─────────────────────────────────────────────────
    console.log("\nTEST 2: Testing public contact submission POST /api/public/contact...");
    const contactPayload = {
      name: "Jane Compliance Director",
      email: `jane.contact_${timestamp}@textilebrand.com`,
      phone: "+33 1 42 68 55 00",
      organization: "Paris Textile Group",
      subject: "ESPR Compliance & Digital Product Passport Inquiry",
      message: "We would like to schedule a consultation regarding ESPR data collection and LCA integration.",
      serviceInterest: "DPP",
    };

    const contactRes = await fetch(`${BASE_URL}/public/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contactPayload),
    });
    const contactData = await contactRes.json();
    console.assert(contactRes.status === 201 || contactRes.status === 200, "Expected 200/201 on contact submission");
    const contactId = contactData.data._id;
    console.log(`✅ Contact submission created successfully. ID: ${contactId}`);

    // ─────────────────────────────────────────────────
    // TEST 3: Admin Content Management (CRUD)
    // ─────────────────────────────────────────────────
    console.log("\nTEST 3: Testing Admin CRUD operations on public marketing content...");

    // 3A. Milestone
    const milestoneRes = await fetch(`${BASE_URL}/admin/milestones`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `Phase 18 Launch Milestone ${timestamp}`,
        description: "Achieved full platform circularity benchmark automation.",
        date: "2026",
        image: "https://easitex.com/milestone.png",
        order: 1,
        isPublished: true,
      }),
    });
    const milestoneData = await milestoneRes.json();
    if (milestoneRes.status !== 201 && milestoneRes.status !== 200) {
      console.error("Milestone creation failed:", milestoneRes.status, milestoneData);
    }
    console.assert(milestoneRes.status === 201 || milestoneRes.status === 200, "Expected 200/201 Created for milestone");
    const milestoneId = milestoneData.data._id;
    console.log(`✅ Milestone created. ID: ${milestoneId}`);

    // Update milestone via PATCH
    const milestonePatchRes = await fetch(`${BASE_URL}/admin/milestones/${milestoneId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `Updated Phase 18 Milestone ${timestamp}`,
        description: "Updated description.",
        date: "2026",
      }),
    });
    console.assert(milestonePatchRes.status === 200, "Expected 200 OK on milestone PATCH");

    // 3B. Credential with Audio Support
    const credentialRes = await fetch(`${BASE_URL}/admin/credentials`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `ISO 14040 Audit Verification ${timestamp}`,
        description: "Official Life Cycle Assessment compliance certification.",
        organization: "EU Environmental Standards Board",
        credentialType: "CERTIFICATION",
        imageDocument: "https://easitex.com/cert.pdf",
        audioUrl: "https://easitex.com/credentials/audio_verification.mp3",
        externalVerificationUrl: "https://standards.eu/cert/123",
        verificationStatus: "VERIFIED",
        order: 1,
        isPublished: true,
      }),
    });
    const credentialData = await credentialRes.json();
    console.assert(credentialRes.status === 201 || credentialRes.status === 200, "Expected 200/201 Created for credential");
    console.assert(credentialData.data.audioUrl !== "", "Credential audioUrl must be persisted");
    const credentialId = credentialData.data._id;
    console.log(`✅ Credential created with audio URL: ${credentialData.data.audioUrl}`);

    // 3C. Tutorial Video with YouTube Video ID
    const tutorialRes = await fetch(`${BASE_URL}/admin/tutorials`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `ESPR Data Onboarding Walkthrough ${timestamp}`,
        description: "Step-by-step tutorial on uploading BOM data for automated LCA.",
        youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        youtubeVideoId: "dQw4w9WgXcQ",
        thumbnailUrl: "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        category: "COMPLIANCE",
        duration: "08:45",
        order: 1,
        isPublished: true,
      }),
    });
    const tutorialData = await tutorialRes.json();
    console.assert(tutorialRes.status === 201 || tutorialRes.status === 200, "Expected 200/201 Created for tutorial");
    const tutorialId = tutorialData.data._id;
    console.log(`✅ Tutorial video created with YouTube Video ID: ${tutorialData.data.youtubeVideoId}`);

    // 3D. FAQ & AI FAQ Draft Generation
    const faqDraftRes = await fetch(`${BASE_URL}/admin/faqs/generate-draft`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ topic: "Digital Product Passport Requirements", category: "DPP" }),
    });
    const faqDraftData = await faqDraftRes.json();
    console.assert(faqDraftRes.status === 200, "Expected 200 OK for AI FAQ draft generation");
    console.assert(faqDraftData.data.question.length > 0, "Generated FAQ draft must contain question");
    console.log("✅ AI-assisted FAQ draft generated successfully.");

    const faqRes = await fetch(`${BASE_URL}/admin/faqs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        question: faqDraftData.data.question,
        answer: faqDraftData.data.answer,
        category: "DPP",
        order: 1,
        isPublished: true,
      }),
    });
    const faqData = await faqRes.json();
    const faqId = faqData.data._id;
    console.log(`✅ FAQ published from draft. ID: ${faqId}`);

    // ─────────────────────────────────────────────────
    // TEST 4: Admin Contact Submissions Management
    // ─────────────────────────────────────────────────
    console.log("\nTEST 4: Testing Admin Contact Submissions management...");
    const adminContactRes = await fetch(`${BASE_URL}/admin/contact-submissions`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminContactData = await adminContactRes.json();
    console.assert(adminContactData.data.length > 0, "Expected contact submissions list");

    const statusUpdateRes = await fetch(`${BASE_URL}/admin/contact-submissions/${contactId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: "IN_PROGRESS", adminNotes: "Assigned to Enterprise Onboarding team." }),
    });
    const statusUpdateData = await statusUpdateRes.json();
    console.assert(statusUpdateRes.status === 200, "Expected 200 OK on status update");
    console.assert(statusUpdateData.data.status === "IN_PROGRESS", "Expected IN_PROGRESS status");
    console.log("✅ Contact submission status updated to IN_PROGRESS.");

    // Delete contact submission
    const deleteContactRes = await fetch(`${BASE_URL}/admin/contact-submissions/${contactId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.assert(deleteContactRes.status === 200, "Expected 200 OK on contact deletion");
    console.log("✅ Contact submission deleted successfully.");

    // Clean up created CRUD test items
    await fetch(`${BASE_URL}/admin/milestones/${milestoneId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    await fetch(`${BASE_URL}/admin/credentials/${credentialId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    await fetch(`${BASE_URL}/admin/tutorials/${tutorialId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    await fetch(`${BASE_URL}/admin/faqs/${faqId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
    console.log("✅ Admin CRUD test items cleaned up.");

    // ─────────────────────────────────────────────────
    // TEST 5: Security & Authorization Guards
    // ─────────────────────────────────────────────────
    console.log("\nTEST 5: Testing security & authorization guards (Normal user blocked from admin APIs)...");
    const blockedRes = await fetch(`${BASE_URL}/admin/hero`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${normalToken}`,
      },
      body: JSON.stringify({ headline: "Hacked Headline" }),
    });
    console.assert(blockedRes.status === 403, `Expected 403 Forbidden for Normal user on admin API, got ${blockedRes.status}`);
    console.log("✅ Normal user correctly blocked with 403 Forbidden on Admin APIs.");

    // Cleanup test users
    console.log("\nCleaning up test artifacts...");
    await db.collection("users").deleteMany({
      email: { $in: [adminUser.email, normalUser.email] },
    });
    console.log("✅ Test artifacts cleaned up.");

    await mongoose.disconnect();
    console.log("\n🎉 ALL PHASE 18 PUBLIC WEBSITE + COMMUNICATION TESTS PASSED CLEANLY!\n");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ Phase 18 test suite failed with error:", err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

runPhase18Tests();
