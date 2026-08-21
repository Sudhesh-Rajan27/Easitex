/**
 * Phase 8 – Community Forum Backend Integration Test
 * Verifies all 20 requirements: Posts CRUD, Comments CRUD, Likes/Unlikes,
 * Duplicate Like Prevention, Search, Reports, and Admin Moderation.
 */

import mongoose from "mongoose";

const BASE_URL = "http://localhost:5000/api";
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

let normalToken = null;
let companyToken = null;
let adminToken = null;
let createdPostId = null;
let createdCommentId = null;
let createdReportId = null;

let passed = 0;
let failed = 0;

function ok(label) { console.log(`  ✅  ${label}`); passed++; }
function fail(label, reason) { console.log(`  ❌  ${label}: ${reason}`); failed++; }

async function setupUsers() {
  await mongoose.connect(MONGO_URI);
  const User = mongoose.model("User", new mongoose.Schema({ email: String, role: String }, { strict: false }));

  // 1. Normal User
  const normalEmail = `forum_normal_${Date.now()}@easitex.com`;
  let res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName: "Forum Normal User", email: normalEmail, password: "Test@1234", role: "NORMAL" }),
  });
  let body = await res.json();
  normalToken = body.data?.token;

  // 2. Company User
  const companyEmail = `forum_company_${Date.now()}@easitex.com`;
  res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName: "Forum Company User", email: companyEmail, password: "Test@1234", role: "COMPANY", companyName: "Textile Co" }),
  });
  body = await res.json();
  companyToken = body.data?.token;

  // 3. Admin User (register then promote to ADMIN)
  const adminEmail = `forum_admin_${Date.now()}@easitex.com`;
  res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName: "Forum Admin User", email: adminEmail, password: "Test@1234", role: "NORMAL" }),
  });
  body = await res.json();

  // Promote in DB
  await User.updateOne({ email: adminEmail }, { $set: { role: "ADMIN" } });

  // Re-login to get JWT with role="ADMIN"
  res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: adminEmail, password: "Test@1234" }),
  });
  body = await res.json();
  adminToken = body.data?.token;

  await mongoose.disconnect();
}

async function main() {
  console.log("=== Phase 8 Community Forum Backend Test ===\n");

  await setupUsers();

  if (!normalToken || !companyToken || !adminToken) {
    console.error("❌ Authentication setup failed. Cannot run test.");
    process.exit(1);
  }
  ok("Tokens created for NORMAL, COMPANY, and ADMIN users");

  // 2. Create Post
  console.log("\n── Forum Post Management ────────────────────────────────");
  let res = await fetch(`${BASE_URL}/forum/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${companyToken}`,
    },
    body: JSON.stringify({
      title: "How to prepare for EU ESPR textile regulations?",
      content: "We are a mid-size apparel manufacturer preparing for EU Ecodesign requirements. What are the best first steps for digital product passports and supply chain transparency?",
      category: "REGULATIONS",
      tags: ["ESPR", "EU", "Compliance", "Textile"],
    }),
  });
  let body = await res.json();

  if (res.status === 201 && body.success && body.data?._id) {
    createdPostId = body.data._id;
    ok(`POST /api/forum/posts → Created post #${createdPostId}`);
  } else {
    fail("POST /api/forum/posts", JSON.stringify(body));
  }

  // 3. Get Posts List (Paginated & Filtered)
  res = await fetch(`${BASE_URL}/forum/posts?category=REGULATIONS&sort=Latest&page=1&limit=5`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && Array.isArray(body.data) && body.pagination) {
    ok(`GET /api/forum/posts → Retrieved ${body.data.length} posts (Page ${body.pagination.currentPage}/${body.pagination.totalPages}, Total ${body.pagination.totalItems})`);
  } else {
    fail("GET /api/forum/posts", JSON.stringify(body));
  }

  // 4. Get Single Post by ID
  res = await fetch(`${BASE_URL}/forum/posts/${createdPostId}`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.post) {
    ok(`GET /api/forum/posts/:id → Retrieved post (Views: ${body.data.post.viewsCount}, Author: ${body.data.post.authorId?.fullName || "User"})`);
  } else {
    fail("GET /api/forum/posts/:id", JSON.stringify(body));
  }

  // 5. Update Post (Author)
  res = await fetch(`${BASE_URL}/forum/posts/${createdPostId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${companyToken}`,
    },
    body: JSON.stringify({
      title: "Updated: How to prepare for EU ESPR textile regulations 2026?",
    }),
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.title.includes("2026")) {
    ok("PUT /api/forum/posts/:id → Post title updated");
  } else {
    fail("PUT /api/forum/posts/:id", JSON.stringify(body));
  }

  // 6. Post Likes & Duplicate Prevention
  console.log("\n── Like System & Duplicate Prevention ──────────────────");
  res = await fetch(`${BASE_URL}/forum/posts/${createdPostId}/like`, {
    method: "POST",
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.likesCount === 1) {
    ok("POST /api/forum/posts/:id/like → Liked post (Count: 1)");
  } else {
    fail("POST /api/forum/posts/:id/like", JSON.stringify(body));
  }

  // Duplicate like attempt
  res = await fetch(`${BASE_URL}/forum/posts/${createdPostId}/like`, {
    method: "POST",
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.likesCount === 1) {
    ok("POST /api/forum/posts/:id/like → Duplicate like attempt safely prevented (Count remains 1)");
  } else {
    fail("Duplicate Like Prevention", JSON.stringify(body));
  }

  // Unlike post
  res = await fetch(`${BASE_URL}/forum/posts/${createdPostId}/like`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.likesCount === 0) {
    ok("DELETE /api/forum/posts/:id/like → Unliked post (Count: 0)");
  } else {
    fail("DELETE /api/forum/posts/:id/like", JSON.stringify(body));
  }

  // 7. Comments CRUD
  console.log("\n── Comments System ─────────────────────────────────────");
  res = await fetch(`${BASE_URL}/forum/posts/${createdPostId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${normalToken}`,
    },
    body: JSON.stringify({
      content: "Great question! Start with a full supply chain audit to trace tier-1 and tier-2 suppliers.",
    }),
  });
  body = await res.json();
  if (res.status === 201 && body.success && body.data?._id) {
    createdCommentId = body.data._id;
    ok(`POST /api/forum/posts/:postId/comments → Added comment #${createdCommentId}`);
  } else {
    fail("POST /api/forum/posts/:postId/comments", JSON.stringify(body));
  }

  // Get Comments List
  res = await fetch(`${BASE_URL}/forum/posts/${createdPostId}/comments?page=1&limit=10`, {
    headers: { Authorization: `Bearer ${companyToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && Array.isArray(body.data) && body.data.length >= 1) {
    ok(`GET /api/forum/posts/:postId/comments → Retrieved ${body.data.length} comments`);
  } else {
    fail("GET /api/forum/posts/:postId/comments", JSON.stringify(body));
  }

  // Comment Like & Unlike
  res = await fetch(`${BASE_URL}/forum/comments/${createdCommentId}/like`, {
    method: "POST",
    headers: { Authorization: `Bearer ${companyToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.likesCount === 1) {
    ok("POST /api/forum/comments/:id/like → Comment liked");
  } else {
    fail("POST /api/forum/comments/:id/like", JSON.stringify(body));
  }

  res = await fetch(`${BASE_URL}/forum/comments/${createdCommentId}/like`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${companyToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.likesCount === 0) {
    ok("DELETE /api/forum/comments/:id/like → Comment unliked");
  } else {
    fail("DELETE /api/forum/comments/:id/like", JSON.stringify(body));
  }

  // Update Comment
  res = await fetch(`${BASE_URL}/forum/comments/${createdCommentId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${normalToken}`,
    },
    body: JSON.stringify({
      content: "Updated comment: Start with a full supply chain audit to trace tier-1 through tier-4 suppliers.",
    }),
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.content.includes("tier-4")) {
    ok("PUT /api/forum/comments/:id → Comment updated");
  } else {
    fail("PUT /api/forum/comments/:id", JSON.stringify(body));
  }

  // 8. Search
  console.log("\n── Forum Search ────────────────────────────────────────");
  res = await fetch(`${BASE_URL}/forum/search?query=ESPR&page=1&limit=5`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && Array.isArray(body.data) && body.pagination) {
    ok(`GET /api/forum/search?query=ESPR → Found ${body.data.length} matching posts`);
  } else {
    fail("GET /api/forum/search", JSON.stringify(body));
  }

  // 9. Reporting & Moderation
  console.log("\n── Reporting & Admin Moderation ─────────────────────────");
  res = await fetch(`${BASE_URL}/forum/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${normalToken}`,
    },
    body: JSON.stringify({
      targetType: "POST",
      targetId: createdPostId,
      reason: "MISINFORMATION",
      description: "Testing moderation report workflow.",
    }),
  });
  body = await res.json();
  if (res.status === 201 && body.success && body.data?._id) {
    createdReportId = body.data._id;
    ok(`POST /api/forum/reports → Created report #${createdReportId}`);
  } else {
    fail("POST /api/forum/reports", JSON.stringify(body));
  }

  // Admin List Reports
  res = await fetch(`${BASE_URL}/forum/admin/reports?status=PENDING&page=1&limit=5`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && Array.isArray(body.data)) {
    ok(`GET /api/forum/admin/reports → Admin retrieved ${body.data.length} pending reports`);
  } else {
    fail("GET /api/forum/admin/reports", JSON.stringify(body));
  }

  // Admin Resolve Report
  res = await fetch(`${BASE_URL}/forum/admin/reports/${createdReportId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action: "DISMISS" }),
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.status === "DISMISSED") {
    ok(`PUT /api/forum/admin/reports/:id → Admin resolved report (Action: DISMISS)`);
  } else {
    fail("PUT /api/forum/admin/reports/:id", JSON.stringify(body));
  }

  // Admin Hide Post
  res = await fetch(`${BASE_URL}/forum/admin/posts/${createdPostId}/hide`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success && body.data?.status === "HIDDEN") {
    ok("PUT /api/forum/admin/posts/:id/hide → Admin hid post");
  } else {
    fail("PUT /api/forum/admin/posts/:id/hide", JSON.stringify(body));
  }

  // Delete Post (Author soft delete)
  res = await fetch(`${BASE_URL}/forum/posts/${createdPostId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${companyToken}` },
  });
  body = await res.json();
  if (res.status === 200 && body.success) {
    ok("DELETE /api/forum/posts/:id → Soft deleted post");
  } else {
    fail("DELETE /api/forum/posts/:id", JSON.stringify(body));
  }

  console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
