import assert from "assert";

const BASE_URL = "http://localhost:5000/api";

const rand = () => Math.random().toString(36).substring(2, 8);

async function req(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    /* not json */
  }

  return {
    status: response.status,
    ok: response.ok,
    json,
  };
}

async function runTests() {
  console.log("🚀 Starting Phase 11 integration tests...");

  const normalEmail = `normal_${rand()}@example.com`;
  const contribEmail = `contrib_${rand()}@example.com`;
  const adminEmail = `admin_${rand()}@example.com`;
  const password = "Password@123";

  // 1. Register users
  console.log("➡️ Registering test users...");
  const normalReg = await req("/auth/register", {
    method: "POST",
    body: { fullName: "Normal User", email: normalEmail, password },
  });
  assert.strictEqual(normalReg.status, 201, `Reg normal user failed: ${JSON.stringify(normalReg.json)}`);

  const contribReg = await req("/auth/register", {
    method: "POST",
    body: { fullName: "Contributor User", email: contribEmail, password },
  });
  assert.strictEqual(contribReg.status, 201, "Reg contrib user failed");

  const adminReg = await req("/auth/register", {
    method: "POST",
    body: { fullName: "Admin User", email: adminEmail, password },
  });
  assert.strictEqual(adminReg.status, 201, "Reg admin user failed");

  // Log in to get tokens
  console.log("➡️ Logging in test users...");
  const normalLogin = await req("/auth/login", {
    method: "POST",
    body: { email: normalEmail, password },
  });
  const normalToken = normalLogin.json.data.token;

  const contribLogin = await req("/auth/login", {
    method: "POST",
    body: { email: contribEmail, password },
  });
  const contribToken = contribLogin.json.data.token;

  const adminLogin = await req("/auth/login", {
    method: "POST",
    body: { email: adminEmail, password },
  });
  let adminToken = adminLogin.json.data.token;

  // Promote admin user to ADMIN role
  console.log("➡️ Promoting admin user via dev-promote...");
  const promoteRes = await req("/auth/dev-promote", {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(promoteRes.status, 200, "Promote admin user failed");

  // Re-login admin to refresh role in token if needed (depending on implementation, dev-promote returns new user/token or just updates DB)
  const adminLogin2 = await req("/auth/login", {
    method: "POST",
    body: { email: adminEmail, password },
  });
  adminToken = adminLogin2.json.data.token;

  // Verify roles
  const meAdmin = await req("/auth/me", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(meAdmin.json.data.role, "ADMIN", "Admin promote check failed");

  const meNormal = await req("/auth/me", {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  assert.strictEqual(meNormal.json.data.canContribute, false, "canContribute default should be false");

  // ==========================================
  //  CONTRIBUTOR ACCESS REQUEST TEST FLOW
  // ==========================================
  console.log("\n🧪 Testing Contributor access requests...");

  // 2. Normal user tries to submit an Insight submission -> should be blocked with 403
  const badSubmit = await req("/insights/submissions", {
    method: "POST",
    headers: { Authorization: `Bearer ${normalToken}` },
    body: {
      title: "Sustainable Textile Fibers",
      content: "Detailed markdown content about sustainable textile fiber standards...",
      summary: "Short summary about textile fiber types and compliance.",
      contentType: "EDUCATIONAL_ARTICLE",
      category: "COMPLIANCE",
      tags: ["textile", "standards"],
      sources: [
        {
          sourceType: "STANDARDS_ORGANIZATION",
          name: "Global Organic Textile Standard",
          url: "https://global-standard.org",
        },
      ],
    },
  });
  assert.strictEqual(badSubmit.status, 403, "Normal user should be forbidden from submitting insights");

  // 3. User requests contributor access
  const requestRes = await req("/contributors/request", {
    method: "POST",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: {
      professionalBackground: "Sustainability consultant with 8 years of experience.",
      organization: "EcoTextile Advisors",
      areasOfExpertise: ["Circular Design", "LCA Modeling"],
      reasonForContribution: "Want to share verified guides and checklists for ESG compliance.",
      credentials: ["https://linkedin.com/in/dummy-expert"],
      sourceOfCredibility: "Certified ESG Auditor #98124",
    },
  });
  assert.strictEqual(requestRes.status, 201, `Contributor request creation failed: ${JSON.stringify(requestRes.json)}`);
  const requestId = requestRes.json.data._id;
  const contribUserId = requestRes.json.data.user;

  // Duplicate request protection
  const dupRequestRes = await req("/contributors/request", {
    method: "POST",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: {
      professionalBackground: "Try again background.",
      organization: "EcoTextile Advisors",
      areasOfExpertise: ["Circular Design"],
      reasonForContribution: "Dup check.",
      sourceOfCredibility: "Auditor",
    },
  });
  assert.strictEqual(dupRequestRes.status, 400, "Duplicate pending request should be blocked");

  // Admin views requests
  const listRequests = await req("/admin/contributors/requests", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(listRequests.status, 200, "List requests failed");
  const foundRequest = listRequests.json.data.requests.find((r) => r._id === requestId);
  assert.ok(foundRequest, "Created request not found in admin requests list");

  // Admin approves contributor request
  const approveRes = await req(`/admin/contributors/requests/${requestId}/approve`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { adminNotes: "Verified credentials and auditor certificate." },
  });
  assert.strictEqual(approveRes.status, 200, "Approve request failed");
  assert.strictEqual(approveRes.json.data.status, "APPROVED");

  // Verify contributor status on User model
  const meContrib = await req("/auth/me", {
    headers: { Authorization: `Bearer ${contribToken}` },
  });
  assert.strictEqual(meContrib.json.data.canContribute, true, "User canContribute did not update to true");

  // Duplicate request after approval check
  const dupRequestRes2 = await req("/contributors/request", {
    method: "POST",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: {
      professionalBackground: "Try again background.",
      organization: "EcoTextile Advisors",
      areasOfExpertise: ["Circular Design"],
      reasonForContribution: "Dup check.",
      sourceOfCredibility: "Auditor",
    },
  });
  assert.strictEqual(dupRequestRes2.status, 400, "Duplicate request while already approved should be blocked");

  // Test admin revokes contribution privileges
  console.log("➡️ Testing Admin contributor revocation...");
  const revokeRes = await req(`/admin/contributors/${contribUserId}/revoke`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { adminNotes: "Revoked due to policy changes." },
  });
  assert.strictEqual(revokeRes.status, 200, "Revoke contributor privileges failed");

  const meContribRevoked = await req("/auth/me", {
    headers: { Authorization: `Bearer ${contribToken}` },
  });
  assert.strictEqual(meContribRevoked.json.data.canContribute, false, "canContribute was not set to false after revocation");

  // Approve again for next tests
  console.log("➡️ Re-approving contributor user for submission tests...");
  // Create a new request since past request is approved
  const requestRes2 = await req("/contributors/request", {
    method: "POST",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: {
      professionalBackground: "Request 2 background.",
      organization: "EcoTextile Advisors",
      areasOfExpertise: ["Circular Design"],
      reasonForContribution: "Reason 2 contribution details.",
      sourceOfCredibility: "ESG Auditor",
    },
  });
  const requestId2 = requestRes2.json.data._id;
  const approveRes2 = await req(`/admin/contributors/requests/${requestId2}/approve`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { adminNotes: "Re-approved." },
  });
  assert.strictEqual(approveRes2.status, 200, "Re-approve request failed");

  // ==========================================
  //  INSIGHTS USER SUBMISSIONS TEST FLOW
  // ==========================================
  console.log("\n🧪 Testing Insights user contribution submissions...");

  // 4. Contributor user creates Insight submission
  const submitRes = await req("/insights/submissions", {
    method: "POST",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: {
      title: "Sustainable Textile Fibers",
      content: "Detailed markdown content about sustainable textile fiber standards...",
      summary: "Short summary about textile fiber types and compliance.",
      contentType: "EDUCATIONAL_ARTICLE",
      category: "COMPLIANCE",
      tags: ["textile", "standards"],
      sources: [
        {
          sourceType: "STANDARDS_ORGANIZATION",
          name: "Global Organic Textile Standard",
          url: "https://global-standard.org",
          documentTitle: "GOTS Standard Version 7.0",
          publicationDate: new Date().toISOString(),
          description: "Official organic certification standards document.",
        },
      ],
    },
  });
  assert.strictEqual(submitRes.status, 201, `Submission creation failed: ${JSON.stringify(submitRes.json)}`);
  const submissionId = submitRes.json.data._id;
  assert.strictEqual(submitRes.json.data.status, "PENDING_REVIEW");

  // Contributor views own submissions list
  const ownList = await req("/insights/submissions/my", {
    headers: { Authorization: `Bearer ${contribToken}` },
  });
  assert.strictEqual(ownList.status, 200, "Own submissions list fetch failed");
  assert.ok(ownList.json.data.submissions.length >= 1, "Own submissions empty");

  // Contributor gets details
  const detailSub = await req(`/insights/submissions/${submissionId}`, {
    headers: { Authorization: `Bearer ${contribToken}` },
  });
  assert.strictEqual(detailSub.status, 200, "Own submission details failed");
  assert.strictEqual(detailSub.json.data.title, "Sustainable Textile Fibers");

  // Contributor updates own submission
  const updateSub = await req(`/insights/submissions/${submissionId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: { title: "Updated Sustainable Textile Fibers" },
  });
  assert.strictEqual(updateSub.status, 200, "Update own submission failed");
  assert.strictEqual(updateSub.json.data.title, "Updated Sustainable Textile Fibers");

  // Normal user cannot view or edit contributor's submission
  const badDetailSub = await req(`/insights/submissions/${submissionId}`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  assert.strictEqual(badDetailSub.status, 403, "Normal user should not view others' submissions");

  // Admin lists submissions
  const adminListSub = await req("/admin/insights/submissions", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(adminListSub.status, 200, "Admin list submissions failed");
  const foundSub = adminListSub.json.data.submissions.find((s) => s._id === submissionId);
  assert.ok(foundSub, "Submission not found in admin list");

  // Admin approves submission
  console.log("➡️ Approving submission & publishing article...");
  const approveSubRes = await req(`/admin/insights/submissions/${submissionId}/approve`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { adminNotes: "Excellent verified article." },
  });
  assert.strictEqual(approveSubRes.status, 200, `Approve submission failed: ${JSON.stringify(approveSubRes.json)}`);
  const articleId = approveSubRes.json.data.articleId;
  assert.ok(articleId, "Article ID not populated on approved submission");

  // Verify article is published in knowledge articles
  console.log("➡️ Verifying published article in public knowledge-hub...");
  const checkArticle = await req(`/knowledge-hub/articles?search=Fibers`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  assert.strictEqual(checkArticle.status, 200, "Public articles list failed");
  const foundArticle = checkArticle.json.data.find((a) => a._id === articleId);
  assert.ok(foundArticle, "Published article not found in knowledge-hub list");
  assert.strictEqual(foundArticle.title, "Updated Sustainable Textile Fibers");

  // Contributor tries to edit approved submission -> should fail with 400
  const editApproved = await req(`/insights/submissions/${submissionId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: { title: "Try to break title" },
  });
  assert.strictEqual(editApproved.status, 400, "Editing approved submission should be blocked");

  // ==========================================
  //  COMMUNITY FORUM TEST FLOW
  // ==========================================
  console.log("\n🧪 Testing Community Forum...");

  // Create post
  const createPostRes = await req("/community/posts", {
    method: "POST",
    headers: { Authorization: `Bearer ${normalToken}` },
    body: {
      title: "Community ESG discussion",
      content: "Let us discuss modern ESG frameworks and textile manufacturing compliance requirements.",
      category: "COMPLIANCE",
      tags: ["esg", "textiles"],
    },
  });
  assert.strictEqual(createPostRes.status, 201, `Create post failed: ${JSON.stringify(createPostRes.json)}`);
  const postId = createPostRes.json.data._id;

  // List posts
  const listPostsRes = await req("/community/posts", {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  assert.strictEqual(listPostsRes.status, 200, "List posts failed");
  const foundPost = listPostsRes.json.data.posts.find((p) => p._id === postId);
  assert.ok(foundPost, "Created post not found in posts feed");

  // Update post
  const updatePostRes = await req(`/community/posts/${postId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${normalToken}` },
    body: { title: "Updated Community ESG discussion" },
  });
  assert.strictEqual(updatePostRes.status, 200, "Update own post failed");

  // Other user attempts to update post -> should fail with 403
  const badUpdatePost = await req(`/community/posts/${postId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: { title: "Hacked title" },
  });
  assert.strictEqual(badUpdatePost.status, 403, "Other user should not edit post");

  // Create comment
  const commentRes = await req(`/community/posts/${postId}/comments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: { content: "Fascinating ESG topic. GOTS 7.0 is very relevant." },
  });
  assert.strictEqual(commentRes.status, 201, "Create comment failed");
  const commentId = commentRes.json.data._id;

  // List comments
  const listCommentsRes = await req(`/community/posts/${postId}/comments`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  assert.strictEqual(listCommentsRes.status, 200, "List comments failed");
  const foundComment = listCommentsRes.json.data.find((c) => c._id === commentId);
  assert.ok(foundComment, "Created comment not found in comments list");

  // Delete own comment
  const deleteCommentRes = await req(`/community/comments/${commentId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${contribToken}` },
  });
  assert.strictEqual(deleteCommentRes.status, 200, "Delete own comment failed");

  // Create another comment for admin moderation test
  const commentRes2 = await req(`/community/posts/${postId}/comments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${contribToken}` },
    body: { content: "Moderate this comment please." },
  });
  const commentId2 = commentRes2.json.data._id;

  // Admin pins the post
  console.log("➡️ Moderating post (pin)...");
  const pinRes = await req(`/admin/community/posts/${postId}/pin`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(pinRes.status, 200, "Admin pin post failed");
  assert.strictEqual(pinRes.json.data.isPinned, true);

  // Admin hides the post
  console.log("➡️ Moderating post (hide)...");
  const hideRes = await req(`/admin/community/posts/${postId}/hide`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { adminNotes: "Hidden by admin due to formatting." },
  });
  assert.strictEqual(hideRes.status, 200, "Admin hide post failed");
  assert.strictEqual(hideRes.json.data.status, "HIDDEN");

  // Admin hides the comment
  console.log("➡️ Moderating comment (hide)...");
  const hideCommentRes = await req(`/admin/community/comments/${commentId2}/hide`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(hideCommentRes.status, 200, "Admin hide comment failed");
  assert.strictEqual(hideCommentRes.json.data.status, "HIDDEN");

  // Clean up submissions & articles
  console.log("➡️ Cleaning up Insight submission & published article...");
  const deleteSubRes = await req(`/admin/insights/submissions/${submissionId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(deleteSubRes.status, 200, "Delete submission failed");

  // Verify article is removed from public list
  const checkArticle2 = await req(`/knowledge-hub/articles?search=Fibers`, {
    headers: { Authorization: `Bearer ${normalToken}` },
  });
  const foundArticle2 = checkArticle2.json.data.find((a) => a._id === articleId);
  assert.ok(!foundArticle2, "Article was not deleted from database");

  console.log("\n✅ All Phase 11 integration tests passed successfully! 🎉");
}

runTests().catch((err) => {
  console.error("❌ Test run failed:", err);
  process.exit(1);
});
