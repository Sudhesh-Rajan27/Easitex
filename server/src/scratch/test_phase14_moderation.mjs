import assert from "assert";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = "http://localhost:5000/api";
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/easitex";

const randomEmail = (prefix) => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}@easitex.com`;

async function main() {
  console.log("🚀 Starting Phase 14 Backend Moderation & Credibility Integration Tests...\n");

  console.log("Connecting to MONGO_URI:", MONGO_URI);
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB for test setup.");

  // 1. Register Admin User
  const adminEmail = randomEmail("admin_mod");
  const adminRes = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Admin Moderator",
      email: adminEmail,
      password: "AdminPassword123!",
      role: "NORMAL",
    }),
  });
  const adminData = await adminRes.json();
  assert.strictEqual(adminData.success, true, `Admin registration failed: ${adminData.message}`);
  const adminId = adminData.data.user._id || adminData.data.user.id;
  console.log("Registered admin user object:", JSON.stringify(adminData.data.user));

  // Promote to ADMIN directly in MongoDB
  const User = (await import("../models/User.js")).default;
  const updatedUser = await User.findByIdAndUpdate(adminId, { role: "ADMIN" }, { new: true });
  console.log("Updated user in DB:", updatedUser ? updatedUser.role : "NOT_FOUND");

  // Log in to get fresh token with ADMIN role
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: adminEmail,
      password: "AdminPassword123!",
    }),
  });
  const loginData = await loginRes.json();
  const adminToken = loginData.data.token;
  console.log("✅ Admin user created, promoted to ADMIN role, & fresh token obtained.");

  // 2. Register Normal User (Author)
  const userEmail = randomEmail("user_author");
  const userRes = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Jane Sustainability",
      email: userEmail,
      password: "UserPassword123!",
      role: "NORMAL",
    }),
  });
  const userData = await userRes.json();
  assert.strictEqual(userData.success, true, `User registration failed: ${userData.message}`);
  const userToken = userData.data.token;
  const userId = userData.data.user.id;
  console.log("✅ Normal user created & authenticated.");

  // 3. Check Initial Credibility Status
  const statusRes1 = await fetch(`${BASE_URL}/contributors/status`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const statusData1 = await statusRes1.json();
  console.log("StatusData1 response:", JSON.stringify(statusData1));
  assert.strictEqual(statusData1.success, true);
  assert.strictEqual(statusData1.data.canPublish, false, "Normal user should not be able to publish initially");
  console.log("✅ Initial status check verified (canPublish: false).");

  // 4. Attempt submitting Insight before contributor approval (should fail 403)
  const unapprovedSubmissionRes = await fetch(`${BASE_URL}/insights/submissions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      title: "Unapproved Sustainability Guide",
      summary: "This should be blocked because user is not a contributor.",
      content: "Detailed content about sustainable textiles and eco-design principles.",
      contentType: "EDUCATIONAL_ARTICLE",
      category: "SUSTAINABILITY",
      sources: [
        {
          sourceType: "OFFICIAL_REGULATION",
          name: "EU ESPR Regulation",
          url: "https://ec.europa.eu/environment/publications/espr_en",
        },
      ],
    }),
  });
  assert.strictEqual(unapprovedSubmissionRes.status, 403, "Unapproved user insight submission must return 403");
  console.log("✅ Unapproved user insight submission blocked with 403.");

  // 5. Submit Contributor Request
  const reqRes = await fetch(`${BASE_URL}/contributors/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      professionalBackground: "Senior Environmental Auditor with 8 years experience in textile supply chains.",
      organization: "EcoTex Standards Institute",
      areasOfExpertise: ["LCA", "CSRD", "ESPR"],
      reasonForContribution: "To share verified EU textile compliance guides.",
      credentials: ["ISO 14040 Certified Lead Auditor", "M.Sc. Environmental Engineering"],
      sourceOfCredibility: "https://linkedin.com/in/jane-sustainability-test",
    }),
  });
  const reqData = await reqRes.json();
  assert.strictEqual(reqData.success, true, `Contributor request failed: ${reqData.message}`);
  const requestId = reqData.data._id;
  console.log("✅ Contributor access request submitted successfully.");

  // 6. Check Duplicate Contributor Request (should fail 400)
  const dupReqRes = await fetch(`${BASE_URL}/contributors/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      professionalBackground: "Duplicate request test background.",
      organization: "EcoTex Standards Institute",
      areasOfExpertise: ["LCA"],
      reasonForContribution: "Duplicate request test reason.",
      sourceOfCredibility: "https://linkedin.com/in/jane-sustainability-test",
    }),
  });
  assert.strictEqual(dupReqRes.status, 400, "Duplicate pending request should return 400");
  console.log("✅ Duplicate contributor request blocked with 400.");

  // 7. Admin Approves Contributor Request
  const approveReqRes = await fetch(`${BASE_URL}/admin/contributors/requests/${requestId}/approve`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ adminNotes: "Credibility verified via LinkedIn and ISO certifications." }),
  });
  const approveReqData = await approveReqRes.json();
  assert.strictEqual(approveReqData.success, true, `Approve contributor request failed: ${approveReqData.message}`);
  assert.strictEqual(approveReqData.data.status, "APPROVED");
  console.log("✅ Admin approved contributor request.");

  // 8. Re-check Status after approval
  const statusRes2 = await fetch(`${BASE_URL}/contributors/status`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const statusData2 = await statusRes2.json();
  assert.strictEqual(statusData2.data.status, "APPROVED");
  assert.strictEqual(statusData2.data.canPublish, true, "Approved contributor should have canPublish: true");
  console.log("✅ Credibility status check after approval verified (canPublish: true).");

  // 9. Approved Contributor Submits Insight
  const insightSubRes = await fetch(`${BASE_URL}/insights/submissions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      title: "Comprehensive ESPR Compliance Checklist for Textile Manufacturers",
      summary: "Step-by-step compliance roadmap for eco-design requirements under EU ESPR.",
      content: "Full detailed guide explaining digital product passports, recycled fiber quotas, and durability standards for textile manufacturers operating in the EU market.",
      contentType: "STEP_BY_STEP_GUIDE",
      category: "COMPLIANCE",
      tags: ["ESPR", "EU Regulations", "Textiles"],
      sources: [
        {
          sourceType: "OFFICIAL_REGULATION",
          name: "EU Regulation 2024/1781 (ESPR)",
          url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1781",
          documentTitle: "Ecodesign for Sustainable Products Regulation",
        },
      ],
    }),
  });
  const insightSubData = await insightSubRes.json();
  assert.strictEqual(insightSubData.success, true, `Insight submission failed: ${insightSubData.message}`);
  assert.strictEqual(insightSubData.data.status, "PENDING_REVIEW");
  const submissionId = insightSubData.data._id;
  console.log("✅ Insight submission created with status PENDING_REVIEW.");

  // 10. Admin Verifies Source
  const verifySourceRes = await fetch(`${BASE_URL}/admin/insights/submissions/${submissionId}/sources/0/verify`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const verifySourceData = await verifySourceRes.json();
  assert.strictEqual(verifySourceData.success, true, `Verify source failed: ${verifySourceData.message}`);
  assert.strictEqual(verifySourceData.data.sources[0].verificationStatus, "VERIFIED");
  console.log("✅ Admin verified source reference (verificationStatus: VERIFIED).");

  // 11. Admin Approves Insight Submission (Triggers Knowledge Article Creation & RAG Indexing)
  const approveInsightRes = await fetch(`${BASE_URL}/admin/insights/submissions/${submissionId}/approve`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ adminNotes: "Content verified against EUR-Lex official documents." }),
  });
  const approveInsightData = await approveInsightRes.json();
  assert.strictEqual(approveInsightData.success, true, `Approve insight failed: ${approveInsightData.message}`);
  assert.strictEqual(approveInsightData.data.status, "APPROVED");
  console.log("✅ Admin approved insight submission & triggered RAG indexing.");

  // 12. Create Community Post (Should default to PENDING_REVIEW)
  const commPostRes = await fetch(`${BASE_URL}/community/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      title: "How is your company preparing for DPP implementation?",
      content: "We are currently evaluating QR code providers for garment labels. What solutions are others adopting?",
      category: "DIGITAL_PRODUCT_PASSPORT",
      tags: ["DPP", "Discussion"],
    }),
  });
  const commPostData = await commPostRes.json();
  assert.strictEqual(commPostData.success, true, `Create community post failed: ${commPostData.message}`);
  assert.strictEqual(commPostData.data.status, "PENDING_REVIEW", "Community post must start as PENDING_REVIEW");
  const postId = commPostData.data._id;
  console.log("✅ Community post created with status PENDING_REVIEW.");

  // 13. Confirm Public Community List Hides PENDING_REVIEW Post
  const publicPostsRes1 = await fetch(`${BASE_URL}/community/posts`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const publicPostsData1 = await publicPostsRes1.json();
  const foundPendingInPublic = publicPostsData1.data.posts.some((p) => p._id === postId);
  assert.strictEqual(foundPendingInPublic, false, "Pending community post must NOT appear in public feed");
  console.log("✅ Public community feed correctly excludes PENDING_REVIEW post.");

  // 14. Admin Approves Community Post
  const approvePostRes = await fetch(`${BASE_URL}/admin/community/posts/${postId}/approve`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const approvePostData = await approvePostRes.json();
  assert.strictEqual(approvePostData.success, true, `Approve community post failed: ${approvePostData.message}`);
  assert.strictEqual(approvePostData.data.status, "PUBLISHED");
  console.log("✅ Admin approved community post.");

  // 15. Confirm Public Community List NOW Includes Approved Post
  const publicPostsRes2 = await fetch(`${BASE_URL}/community/posts`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const publicPostsData2 = await publicPostsRes2.json();
  const foundApprovedInPublic = publicPostsData2.data.posts.some((p) => p._id === postId);
  assert.strictEqual(foundApprovedInPublic, true, "Approved community post MUST appear in public feed");
  console.log("✅ Public community feed correctly includes APPROVED post.");

  // 16. Admin Moderation Summary API Check
  const summaryRes = await fetch(`${BASE_URL}/admin/moderation/summary`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const summaryData = await summaryRes.json();
  assert.strictEqual(summaryData.success, true, `Moderation summary failed: ${summaryData.message}`);
  assert("pendingContributors" in summaryData.data);
  assert("pendingInsights" in summaryData.data);
  assert("pendingCommunityPosts" in summaryData.data);
  assert("pendingSources" in summaryData.data);
  assert("indexingFailures" in summaryData.data);
  console.log("✅ Admin moderation summary API verified:", summaryData.data);

  // 17. Admin Moderation Audit Logs API Check
  const logsRes = await fetch(`${BASE_URL}/admin/moderation/logs`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const logsData = await logsRes.json();
  assert.strictEqual(logsData.success, true, `Moderation logs failed: ${logsData.message}`);
  assert(logsData.data.logs.length > 0, "Moderation audit logs should contain logged actions");
  console.log(`✅ Admin moderation audit logs API verified (${logsData.data.logs.length} log entries retrieved).`);

  // 18. Test Admin Suspend Contributor Request
  const suspendRes = await fetch(`${BASE_URL}/admin/contributors/requests/${requestId}/suspend`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ adminNotes: "Temporarily suspended pending account audit." }),
  });
  const suspendData = await suspendRes.json();
  assert.strictEqual(suspendData.success, true, `Suspend contributor request failed: ${suspendData.message}`);
  assert.strictEqual(suspendData.data.status, "SUSPENDED");
  console.log("✅ Admin suspended contributor request.");

  // 19. Re-check Status after suspension
  const statusRes3 = await fetch(`${BASE_URL}/contributors/status`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const statusData3 = await statusRes3.json();
  assert.strictEqual(statusData3.data.status, "SUSPENDED");
  assert.strictEqual(statusData3.data.canPublish, false, "Suspended contributor should have canPublish: false");
  console.log("✅ Credibility status check after suspension verified (canPublish: false).");

  await mongoose.disconnect();
  console.log("\n🎉 ALL PHASE 14 MODERATION & CREDIBILITY BACKEND INTEGRATION TESTS PASSED CLEANLY!");
}

main().catch(async (err) => {
  console.error("\n❌ Integration Test Failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
