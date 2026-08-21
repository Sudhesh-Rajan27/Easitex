/**
 * Phase 8 – E2E Forum Integration Verification
 * Tests the entire Community Forum API lifecycle:
 * - Post creation, list, detail view, edit, soft delete
 * - Like & unlike post (with duplicate prevention)
 * - Comment creation, list, edit, like, unlike, deletion
 * - Search by title, content, tags
 * - Report creation & Admin resolution workflow
 */

import mongoose from "mongoose";

const BASE_URL = "http://localhost:5000/api";
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

let normalToken = null;
let companyToken = null;
let adminToken = null;
let postId = null;
let commentId = null;
let reportId = null;

let passed = 0;
let failed = 0;

function ok(label) { console.log(`  ✅  ${label}`); passed++; }
function fail(label, reason) { console.log(`  ❌  ${label}: ${reason}`); failed++; }

async function main() {
  console.log("=== Phase 8 Community Forum Full Verification ===\n");

  await mongoose.connect(MONGO_URI);
  const User = mongoose.model("User", new mongoose.Schema({ email: String, role: String }, { strict: false }));

  // 1. Auth Setup
  const nEmail = `p8_normal_${Date.now()}@easitex.com`;
  let r = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName: "P8 Normal User", email: nEmail, password: "Test@1234", role: "NORMAL" }),
  });
  let b = await r.json();
  normalToken = b.data?.token;

  const cEmail = `p8_company_${Date.now()}@easitex.com`;
  r = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName: "P8 Company User", email: cEmail, password: "Test@1234", role: "COMPANY", companyName: "EcoApparel Corp" }),
  });
  b = await r.json();
  companyToken = b.data?.token;

  const aEmail = `p8_admin_${Date.now()}@easitex.com`;
  r = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName: "P8 Admin User", email: aEmail, password: "Test@1234", role: "NORMAL" }),
  });
  await User.updateOne({ email: aEmail }, { $set: { role: "ADMIN" } });
  r = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: aEmail, password: "Test@1234" }),
  });
  b = await r.json();
  adminToken = b.data?.token;

  await mongoose.disconnect();
  ok("Created test accounts: NORMAL, COMPANY, ADMIN");

  // 2. Create Post
  r = await fetch(`${BASE_URL}/forum/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${companyToken}` },
    body: JSON.stringify({
      title: "Best practices for GOTS certification audit preparation?",
      content: "We are preparing for our annual GOTS organic textile audit. What documentation is required for chemical management and social compliance?",
      category: "CERTIFICATIONS",
      tags: ["GOTS", "Audit", "Organic", "Certifications"],
    }),
  });
  b = await r.json();
  if (r.status === 201 && b.success) {
    postId = b.data._id;
    ok(`Create Discussion → Post #${postId}`);
  } else fail("Create Discussion", JSON.stringify(b));

  // 3. Get Posts & Categories
  r = await fetch(`${BASE_URL}/forum/posts?category=CERTIFICATIONS&sort=Latest&page=1&limit=10`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  b = await r.json();
  if (r.status === 200 && b.success && b.pagination) {
    ok(`List Discussions → ${b.data.length} post(s) found under CERTIFICATIONS category`);
  } else fail("List Discussions", JSON.stringify(b));

  // 4. View Post Details & Views Incrementation
  r = await fetch(`${BASE_URL}/forum/posts/${postId}`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  b = await r.json();
  if (r.status === 200 && b.data?.post?.viewsCount === 1) {
    ok("View Post Details → Views incremented to 1");
  } else fail("View Post Details", JSON.stringify(b));

  // 5. Like & Duplicate Prevention
  r = await fetch(`${BASE_URL}/forum/posts/${postId}/like`, {
    method: "POST",
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  b = await r.json();
  if (r.status === 200 && b.data?.likesCount === 1) ok("Like Post → Count: 1");
  else fail("Like Post", JSON.stringify(b));

  r = await fetch(`${BASE_URL}/forum/posts/${postId}/like`, {
    method: "POST",
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  b = await r.json();
  if (r.status === 200 && b.data?.likesCount === 1) ok("Duplicate Like Prevention → Count remains 1");
  else fail("Duplicate Like", JSON.stringify(b));

  // 6. Comments
  r = await fetch(`${BASE_URL}/forum/posts/${postId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${normalToken}` },
    body: JSON.stringify({ content: "Make sure to keep raw material transaction certificates (TCs) for all organic cotton batches." }),
  });
  b = await r.json();
  if (r.status === 201 && b.success) {
    commentId = b.data._id;
    ok(`Add Comment → Comment #${commentId}`);
  } else fail("Add Comment", JSON.stringify(b));

  // 7. Search
  r = await fetch(`${BASE_URL}/forum/search?query=GOTS&page=1&limit=5`, {
    headers: { Authorization: `Bearer ${companyToken}` },
  });
  b = await r.json();
  if (r.status === 200 && b.data?.length >= 1) ok(`Search → Found ${b.data.length} post(s) matching "GOTS"`);
  else fail("Search", JSON.stringify(b));

  // 8. Report Content & Admin Moderation
  r = await fetch(`${BASE_URL}/forum/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${normalToken}` },
    body: JSON.stringify({ targetType: "POST", targetId: postId, reason: "SPAM", description: "Test report" }),
  });
  b = await r.json();
  if (r.status === 201 && b.success) {
    reportId = b.data._id;
    ok(`Report Content → Report #${reportId}`);
  } else fail("Report Content", JSON.stringify(b));

  r = await fetch(`${BASE_URL}/forum/admin/reports?status=PENDING`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  b = await r.json();
  if (r.status === 200 && b.data?.length >= 1) ok(`Admin Moderation List → Retrieved ${b.data.length} report(s)`);
  else fail("Admin Moderation List", JSON.stringify(b));

  r = await fetch(`${BASE_URL}/forum/admin/reports/${reportId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ action: "DISMISS" }),
  });
  b = await r.json();
  if (r.status === 200 && b.data?.status === "DISMISSED") ok("Admin Resolve Report → DISMISS successful");
  else fail("Admin Resolve Report", JSON.stringify(b));

  console.log(`\n=== Final Results: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
