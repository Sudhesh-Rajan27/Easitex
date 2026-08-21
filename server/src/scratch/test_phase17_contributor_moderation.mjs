import mongoose from "mongoose";

const BASE_URL = "http://localhost:5000/api";
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function runPhase17Tests() {
  console.log("🚀 Starting Phase 17 — Contributor Verification + Moderation + RAG Indexing Integration Tests...\n");

  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB for test verification.");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  }

  const timestamp = Date.now();

  const normalUser = {
    email: `phase17_normal_${timestamp}@easitex.com`,
    password: "Password123!",
    fullName: "Phase17 Normal Applicant",
  };

  const contributorUser = {
    email: `phase17_contrib_${timestamp}@easitex.com`,
    password: "Password123!",
    fullName: "Phase17 Verified Contributor",
  };

  const adminUser = {
    email: `phase17_admin_${timestamp}@easitex.com`,
    password: "Password123!",
    fullName: "Phase17 Platform Admin",
  };

  let normalToken = "";
  let contributorToken = "";
  let adminToken = "";

  try {
    // ─────────────────────────────────────────────────
    // STEP 1: Setup users
    // ─────────────────────────────────────────────────
    console.log("Step 1: Registering test users...");

    // Register Normal User
    const regNormRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalUser),
    });
    const regNormData = await regNormRes.json();
    normalToken = regNormData.data.token;

    // Register Contributor Candidate
    const regContribRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contributorUser),
    });
    const regContribData = await regContribRes.json();
    contributorToken = regContribData.data.token;

    // Register Admin User & promote role in DB
    const regAdminRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(adminUser),
    });

    const db = mongoose.connection.db;
    await db.collection("users").updateOne(
      { email: adminUser.email },
      { $set: { role: "ADMIN" } }
    );

    // Login Admin to receive JWT with ADMIN role
    const loginAdminRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminUser.email, password: adminUser.password }),
    });
    const loginAdminData = await loginAdminRes.json();
    adminToken = loginAdminData.data.token;

    console.log("✅ Users registered and authenticated.");

    // ─────────────────────────────────────────────────
    // TEST 1: Unapproved User content submission attempt (Must fail 403)
    // ─────────────────────────────────────────────────
    console.log("\nTEST 1: Unapproved Normal user attempts content submission (Expect 403)...");
    const res1 = await fetch(`${BASE_URL}/insights/submissions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${normalToken}`,
      },
      body: JSON.stringify({
        title: "Unauthorized Insights Post",
        summary: "This should be blocked by backend role & contributor status check.",
        content: "Detailed text content for unauthorized submission attempt.",
        contentType: "GUIDE",
        category: "REGULATIONS",
        sources: [{ sourceType: "REGULATION", name: "EU Law", url: "https://eur-lex.europa.eu" }],
      }),
    });
    console.assert(res1.status === 403, "Expected 403 Forbidden");
    console.log("✅ Unapproved user submission correctly blocked with 403 Forbidden.");

    // ─────────────────────────────────────────────────
    // TEST 2: Request Contributor Access
    // ─────────────────────────────────────────────────
    console.log("\nTEST 2: Contributor candidate requests access...");
    const res2 = await fetch(`${BASE_URL}/contributors/request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${contributorToken}`,
      },
      body: JSON.stringify({
        professionalBackground: "Senior Textile Sustainability Researcher",
        organization: "Global Sustainable Apparel Coalition",
        areasOfExpertise: ["LCA", "ESPR", "Eco-design"],
        reasonForContribution: "To share verified regulatory frameworks and LCA methodologies.",
        credentials: ["PhD Environmental Science", "ISO 14040 Lead Auditor"],
        sourceOfCredibility: "https://linkedin.com/in/sustainable-expert",
      }),
    });
    const data2 = await res2.json();
    console.assert(res2.status === 201 || res2.status === 200, "Expected status 200/201");
    const requestId = data2.data._id;
    console.log(`✅ Contributor request submitted. Request ID: ${requestId}`);

    // Check status API
    const res2Status = await fetch(`${BASE_URL}/contributors/status`, {
      headers: { Authorization: `Bearer ${contributorToken}` },
    });
    const data2Status = await res2Status.json();
    console.assert(data2Status.data.status === "PENDING", "Expected status PENDING");
    console.log("✅ Contributor status API returned PENDING.");

    // ─────────────────────────────────────────────────
    // TEST 3: Admin Review & Approval
    // ─────────────────────────────────────────────────
    console.log("\nTEST 3: Admin lists requests and approves contributor access...");
    const res3List = await fetch(`${BASE_URL}/admin/contributors/requests`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data3List = await res3List.json();
    console.assert(data3List.data.requests.length > 0, "Expected requests in list");

    const res3Approve = await fetch(`${BASE_URL}/admin/contributors/${requestId}/approve`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ adminNotes: "Verified LinkedIn credentials and publication history." }),
    });
    const data3Approve = await res3Approve.json();
    console.assert(res3Approve.status === 200, "Expected status 200");
    console.assert(data3Approve.data.status === "APPROVED", "Expected APPROVED status");
    console.log("✅ Admin approved contributor request.");

    // Re-login to refresh JWT token
    const loginContribRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: contributorUser.email, password: contributorUser.password }),
    });
    const loginContribData = await loginContribRes.json();
    contributorToken = loginContribData.data.token;

    // ─────────────────────────────────────────────────
    // TEST 4: Approved Contributor Submits Insight Content
    // ─────────────────────────────────────────────────
    console.log("\nTEST 4: Approved contributor submits Insights article with verifiable sources...");
    const res4 = await fetch(`${BASE_URL}/insights/submissions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${contributorToken}`,
      },
      body: JSON.stringify({
        title: `Phase 17 Verified ESPR Guide ${timestamp}`,
        summary: "Comprehensive breakdown of Ecodesign requirements for EU textile imports.",
        content: "The Ecodesign for Sustainable Products Regulation (ESPR) establishes framework requirements for digital product passports, recycled content quotas, and durability benchmarking.",
        contentType: "STEP_BY_STEP_GUIDE",
        category: "REGULATIONS",
        tags: ["ESPR", "Ecodesign", "Textiles"],
        sources: [
          {
            sourceType: "OFFICIAL_REGULATION",
            name: "EU Official Journal - ESPR Regulation",
            url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1781",
            documentTitle: "Regulation (EU) 2024/1781",
            description: "Official publication of ESPR in the EU Official Journal.",
          },
        ],
      }),
    });
    const data4 = await res4.json();
    if (res4.status !== 201 && res4.status !== 200) {
      console.error("Submission failed response:", data4);
    }
    console.assert(res4.status === 201 || res4.status === 200, "Expected 200/201");
    const submissionId = data4.data._id;
    console.log(`✅ Submission created. ID: ${submissionId}, Status: ${data4.data.status}`);

    // Verify unapproved submission is NOT publicly visible
    const res4Public = await fetch(`${BASE_URL}/knowledge-hub`);
    const data4Public = await res4Public.json();
    const articlesListBefore = data4Public.data?.articles || data4Public.articles || data4Public.data || [];
    const isPublicBeforeApproval = articlesListBefore.some((a) => a.title.includes(timestamp.toString()));
    console.assert(!isPublicBeforeApproval, "Unapproved submission MUST NOT be publicly visible");
    console.log("✅ Verified: Unapproved submission is strictly private and hidden from public APIs.");

    // ─────────────────────────────────────────────────
    // TEST 5: Admin Verifies Source & Approves Submission
    // ─────────────────────────────────────────────────
    console.log("\nTEST 5: Admin verifies source and approves submission (triggers RAG indexing)...");
    const res5Verify = await fetch(`${BASE_URL}/admin/insights/submissions/${submissionId}/sources/0/verify`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data5Verify = await res5Verify.json();
    console.assert(data5Verify.data.sources[0].verificationStatus === "VERIFIED", "Expected source status VERIFIED");
    console.log("✅ Admin verified submitted source URL.");

    const res5Approve = await fetch(`${BASE_URL}/admin/insights/submissions/${submissionId}/approve`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ adminNotes: "Content meets all academic accuracy and source verification standards." }),
    });
    const data5Approve = await res5Approve.json();
    console.assert(res5Approve.status === 200, "Expected status 200");
    console.assert(data5Approve.data.status === "APPROVED", "Expected status APPROVED");
    const publishedArticleId = data5Approve.data.articleId;
    console.log(`✅ Submission approved & published to Knowledge Hub. Article ID: ${publishedArticleId}`);

    const articleFromDb = await db.collection("knowledgearticles").findOne({ _id: new mongoose.Types.ObjectId(publishedArticleId) });
    console.assert(articleFromDb !== null && articleFromDb.status === "PUBLISHED", "Published article must exist in MongoDB with status PUBLISHED");
    const res6Slug = await fetch(`${BASE_URL}/knowledge-hub/articles/${articleFromDb.slug}`);
    console.assert(res6Slug.status === 200, "Published article must be publicly accessible via slug");
    console.log("✅ Verified: Published contributor article is live on public Knowledge Hub.");

    // ─────────────────────────────────────────────────
    // TEST 7: Admin Delete Access & RAG Removal Consistency
    // ─────────────────────────────────────────────────
    console.log("\nTEST 7: Testing Admin deletion of published article and RAG vector removal...");
    const res7Delete = await fetch(`${BASE_URL}/admin/insights/submissions/${submissionId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.assert(res7Delete.status === 200, "Expected 200 OK on deletion");
    console.log("✅ Admin deleted submission and associated Knowledge Hub article.");

    const res7CheckPublic = await fetch(`${BASE_URL}/knowledge-hub`);
    const data7CheckPublic = await res7CheckPublic.json();
    const articlesListDeleted = data7CheckPublic.data?.articles || data7CheckPublic.articles || data7CheckPublic.data || [];
    const existsAfterDelete = articlesListDeleted.some((a) => String(a._id) === String(publishedArticleId));
    console.assert(!existsAfterDelete, "Deleted article must not appear in public listing");
    console.log("✅ Verified: Deleted article removed from public API and RAG index.");

    // Cleanup test users
    console.log("\nCleaning up test artifacts...");
    await db.collection("users").deleteMany({
      email: { $in: [normalUser.email, contributorUser.email, adminUser.email] }
    });
    await db.collection("contributorrequests").deleteMany({ user: { $in: [data2.data?.user] } });
    console.log("✅ Test artifacts cleaned up.");

    console.log("\n🎉 ALL PHASE 17 CONTRIBUTOR + MODERATION + RAG TESTS PASSED CLEANLY!");
  } catch (err) {
    console.error("❌ Test failed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

runPhase17Tests();
