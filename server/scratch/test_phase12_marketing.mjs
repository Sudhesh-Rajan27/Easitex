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
  console.log("🚀 Starting Phase 12 integration tests...");

  const normalEmail = `normal_${rand()}@example.com`;
  const adminEmail = `admin_${rand()}@example.com`;
  const password = "Password@123";

  // 1. Register users
  console.log("➡️ Registering test users...");
  const normalReg = await req("/auth/register", {
    method: "POST",
    body: { fullName: "Normal User", email: normalEmail, password },
  });
  assert.strictEqual(normalReg.status, 201, `Reg normal user failed: ${JSON.stringify(normalReg.json)}`);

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

  // Re-login admin to refresh token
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

  // ─────────────────────────────────────────────────
  //  Test 1: Public configuration fetches (default configurations)
  // ─────────────────────────────────────────────────
  console.log("🧪 Testing default public configurations...");
  
  const companyInfo = await req("/public/company");
  assert.strictEqual(companyInfo.status, 200);
  assert.strictEqual(companyInfo.json.data.tagline, "Of the professionals, for the professionals and by the professionals");

  const socialLinks = await req("/public/social-links");
  assert.strictEqual(socialLinks.status, 200);
  assert.ok(socialLinks.json.data.whatsAppCommunity.includes("whatsapp"));

  const platformConfig = await req("/public/platform");
  assert.strictEqual(platformConfig.status, 200);
  assert.strictEqual(platformConfig.json.data.appUrl, "http://localhost:3000");

  // ─────────────────────────────────────────────────
  //  Test 2: Config modification as Admin vs Normal user
  // ─────────────────────────────────────────────────
  console.log("🧪 Testing configuration modification...");

  const updatePayload = {
    tagline: "EasiTex: The Sustainable Frontier",
    introduction: "Updated intro text.",
    whatsAppCommunityLink: "https://chat.whatsapp.com/updated",
  };

  const updateNormal = await req("/admin/company", {
    method: "PUT",
    headers: { Authorization: `Bearer ${normalToken}` },
    body: updatePayload,
  });
  assert.strictEqual(updateNormal.status, 403, "Normal user was able to modify configurations!");

  const updateAdmin = await req("/admin/company", {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: updatePayload,
  });
  assert.strictEqual(updateAdmin.status, 200, `Admin config update failed: ${JSON.stringify(updateAdmin.json)}`);

  // Verify modification is public
  const companyInfoUpdated = await req("/public/company");
  assert.strictEqual(companyInfoUpdated.json.data.tagline, "EasiTex: The Sustainable Frontier");

  // ─────────────────────────────────────────────────
  //  Test 3: Milestones CRUD & Publishing
  // ─────────────────────────────────────────────────
  console.log("🧪 Testing Milestones CRUD & draft filtering...");

  const milePayload1 = { title: "Milestone A", description: "Created first LCA tool.", date: "2024", order: 2, isPublished: true };
  const milePayload2 = { title: "Milestone B (Draft)", description: "Unpublished milestone.", date: "2025", order: 1, isPublished: false };

  // Create as admin
  const mile1 = await req("/admin/milestones", { method: "POST", headers: { Authorization: `Bearer ${adminToken}` }, body: milePayload1 });
  const mile2 = await req("/admin/milestones", { method: "POST", headers: { Authorization: `Bearer ${adminToken}` }, body: milePayload2 });
  assert.strictEqual(mile1.status, 201);
  assert.strictEqual(mile2.status, 201);

  // Fetch as admin (should show both)
  const adminMiles = await req("/admin/milestones", { headers: { Authorization: `Bearer ${adminToken}` } });
  assert.strictEqual(adminMiles.json.data.length, 2);

  // Fetch as public (should only show published, sorted by order ascending)
  const publicMiles = await req("/public/milestones");
  assert.strictEqual(publicMiles.json.data.length, 1);
  assert.strictEqual(publicMiles.json.data[0].title, "Milestone A");

  // Update order/title
  const mile1Id = mile1.json.data._id;
  const updateMile = await req(`/admin/milestones/${mile1Id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { ...milePayload1, title: "Milestone A v2", order: 1 },
  });
  assert.strictEqual(updateMile.status, 200);

  const publicMilesAfterUpdate = await req("/public/milestones");
  assert.strictEqual(publicMilesAfterUpdate.json.data[0].title, "Milestone A v2");

  // Delete
  const deleteMile = await req(`/admin/milestones/${mile1Id}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
  assert.strictEqual(deleteMile.status, 200);

  // ─────────────────────────────────────────────────
  //  Test 4: TeamMember CRUD & FAQ CRUD
  // ─────────────────────────────────────────────────
  console.log("🧪 Testing TeamMembers & FAQs CRUD...");

  // FAQs
  const faq1 = await req("/admin/faqs", {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { question: "What is ESG?", answer: "Environmental, Social and Governance criteria.", category: "ESG", order: 5 },
  });
  assert.strictEqual(faq1.status, 201);

  const publicFaqs = await req("/public/faqs");
  assert.strictEqual(publicFaqs.json.data.length, 1);
  assert.strictEqual(publicFaqs.json.data[0].question, "What is ESG?");

  // Team
  const team1 = await req("/admin/team", {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { name: "Dr. Green", designation: "Chief Architect", bio: "LCA Pioneer", linkedIn: "https://linkedin.com/green" },
  });
  assert.strictEqual(team1.status, 201);

  const publicTeam = await req("/public/team");
  assert.strictEqual(publicTeam.json.data.length, 1);
  assert.strictEqual(publicTeam.json.data[0].name, "Dr. Green");

  // ─────────────────────────────────────────────────
  //  Test 5: YouTube Tutorial metadata (youtube video URL/ID metadata validation)
  // ─────────────────────────────────────────────────
  console.log("🧪 Testing YouTube Tutorials metadata...");

  const videoPayload = {
    title: "How to generate DPP",
    description: "Step by step tutorial video on YouTube",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    youtubeVideoId: "dQw4w9WgXcQ",
    thumbnailUrl: "https://img.youtube.com/vi/dQw4w9WgXcQ/0.jpg",
  };

  const videoRes = await req("/admin/tutorials", {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: videoPayload,
  });
  assert.strictEqual(videoRes.status, 201);

  const publicVideos = await req("/public/tutorials");
  assert.strictEqual(publicVideos.json.data.length, 1);
  assert.strictEqual(publicVideos.json.data[0].youtubeVideoId, "dQw4w9WgXcQ");

  // ─────────────────────────────────────────────────
  //  Test 6: Press Releases & NewsItem view counts increments
  // ─────────────────────────────────────────────────
  console.log("🧪 Testing Press Releases and NewsItem view counts...");

  // Press Releases
  const press1 = await req("/admin/press-releases", {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { title: "EasiTex raises $10M", content: "We are expanding compliance platforms globally.", summary: "Funding round." },
  });
  assert.strictEqual(press1.status, 201);

  const publicPressList = await req("/public/press-releases");
  assert.strictEqual(publicPressList.json.data.length, 1);

  const pressId = press1.json.data._id;
  const publicPressDetail = await req(`/public/press-releases/${pressId}`);
  assert.strictEqual(publicPressDetail.status, 200);
  assert.strictEqual(publicPressDetail.json.data.title, "EasiTex raises $10M");

  // News Items
  const news1 = await req("/admin/news", {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { title: "Global organic cotton prices surge", summary: "Supply constraints driving spikes.", sourceName: "TextileNews" },
  });
  assert.strictEqual(news1.status, 201);

  const newsId = news1.json.data._id;

  // View count checks
  const initialNews = await req(`/public/news/${newsId}`);
  assert.strictEqual(initialNews.status, 200);
  assert.strictEqual(initialNews.json.data.viewCount, 1, "View count increment failed");

  const newsSecondFetch = await req(`/public/news/${newsId}`);
  assert.strictEqual(newsSecondFetch.json.data.viewCount, 2, "Second view count increment failed");

  // Most Read endpoint check
  const mostRead = await req("/public/news/most-read");
  assert.strictEqual(mostRead.status, 200);
  assert.strictEqual(mostRead.json.data[0].title, "Global organic cotton prices surge");

  // ─────────────────────────────────────────────────
  //  Test 7: Contact submissions & admin status updates
  // ─────────────────────────────────────────────────
  console.log("🧪 Testing Contact submissions and moderation...");

  const contactPayload = {
    name: "Business Client",
    email: "client@brand.com",
    phone: "123456789",
    organization: "Circular Brand Co.",
    subject: "LCA Enterprise Pricing",
    message: "Hello, we want to assess 500 clothing articles.",
  };

  const contactSubRes = await req("/public/contact", {
    method: "POST",
    body: contactPayload,
  });
  assert.strictEqual(contactSubRes.status, 201);

  const contactSubId = contactSubRes.json.data._id;

  // Fetch as admin
  const adminContactList = await req("/admin/contact-submissions", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.ok(adminContactList.json.data.length >= 1);

  // Update Status
  const updateStatus = await req(`/admin/contact-submissions/${contactSubId}/status`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { status: "IN_PROGRESS", adminNotes: "Assigned to accounts team." },
  });
  assert.strictEqual(updateStatus.status, 200);
  assert.strictEqual(updateStatus.json.data.status, "IN_PROGRESS");
  assert.strictEqual(updateStatus.json.data.adminNotes, "Assigned to accounts team.");

  // Cleanup creations
  console.log("➡️ Cleaning up test entries...");
  await req(`/admin/team/${team1.json.data._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
  await req(`/admin/faqs/${faq1.json.data._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
  await req(`/admin/tutorials/${videoRes.json.data._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
  await req(`/admin/press-releases/${pressId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });
  await req(`/admin/news/${newsId}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } });

  console.log("✅ All Phase 12 integration tests passed successfully! 🎉");
}

runTests().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
