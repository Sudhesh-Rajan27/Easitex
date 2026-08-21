import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = "http://localhost:5000";
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/easitex";

const randomEmail = (prefix) => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}@easitex.com`;

async function runTests() {
  console.log("🚀 Starting Phase 15 — EasiTex Public Website Backend Integration Tests...\n");

  console.log("Connecting to MongoDB:", MONGO_URI);
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB for test setup.");

  let adminToken = "";
  let normalToken = "";

  // Helper for requests
  async function req(path, method = "GET", body = null, token = null) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`${BASE_URL}${path}`, opts);
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }
    return { status: res.status, ok: res.ok, json };
  }

  // 1. Register and promote Admin User
  console.log("Step 1: Creating test admin user...");
  const adminEmail = randomEmail("admin_mkt");
  const adminReg = await req("/api/auth/register", "POST", {
    fullName: "Marketing Admin",
    email: adminEmail,
    password: "AdminPassword123!",
    role: "NORMAL",
  });
  if (!adminReg.ok) {
    console.error("❌ Admin registration failed:", adminReg.json);
    process.exit(1);
  }
  const adminId = adminReg.json.data.user._id || adminReg.json.data.user.id;

  // Promote to ADMIN directly in MongoDB
  const User = (await import("../models/User.js")).default;
  await User.findByIdAndUpdate(adminId, { role: "ADMIN" }, { new: true });

  // Re-login to get fresh token with ADMIN role
  const adminLogin = await req("/api/auth/login", "POST", {
    email: adminEmail,
    password: "AdminPassword123!",
  });
  adminToken = adminLogin.json.data.token;
  console.log("✅ Admin user setup & login successful.");

  // 2. Register Normal User
  console.log("Step 2: Creating test normal user...");
  const normalEmail = randomEmail("normal_mkt");
  const normalReg = await req("/api/auth/register", "POST", {
    fullName: "Normal User",
    email: normalEmail,
    password: "NormalUser123!",
    role: "NORMAL",
  });
  normalToken = normalReg.json.data.token;
  console.log("✅ Normal user setup & login successful.\n");

  // ── TEST 1: Consolidated Home API ──
  console.log("TEST 1: Testing GET /api/public/home...");
  const homeRes = await req("/api/public/home");
  if (!homeRes.ok || !homeRes.json.data?.hero) {
    console.error("❌ GET /api/public/home failed:", homeRes.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/home passed. Headline:", homeRes.json.data.hero.headline);

  // ── TEST 2: Hero Config ──
  console.log("\nTEST 2: Testing Hero Config (GET & PUT)...");
  const heroGet = await req("/api/public/hero");
  if (!heroGet.ok) {
    console.error("❌ GET /api/public/hero failed:", heroGet.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/hero passed.");

  const heroUpdate = await req(
    "/api/admin/hero",
    "PUT",
    {
      headline: "Updated ESPR Textile Compliance Platform",
      tagline: "Of the professionals, for the professionals",
      introduction: "Empowering textile leaders with LCA and Digital Product Passport intelligence.",
      primaryCtaText: "Start Free Assessment",
      primaryCtaRoute: "/compliance-assessment",
      secondaryCtaText: "Join Community",
      secondaryCtaRoute: "/community",
      bgImageUrl: "https://example.com/bg.jpg",
      bgVideoUrl: "",
    },
    adminToken
  );
  if (!heroUpdate.ok || heroUpdate.json.data.headline !== "Updated ESPR Textile Compliance Platform") {
    console.error("❌ PUT /api/admin/hero failed:", heroUpdate.json);
    process.exit(1);
  }
  console.log("✅ PUT /api/admin/hero passed.");

  // ── TEST 3: Company Info ──
  console.log("\nTEST 3: Testing Company Info (GET & PUT)...");
  const companyGet = await req("/api/public/company");
  if (!companyGet.ok) {
    console.error("❌ GET /api/public/company failed:", companyGet.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/company passed.");

  const companyUpdate = await req(
    "/api/admin/company",
    "PUT",
    {
      introduction: "EasiTex is a leading textile sustainability platform.",
      tagline: "Professional textile intelligence",
      mission: "Transform textile supply chains.",
      vision: "Global standards for textile LCA.",
      coreValues: ["Rigor", "Verifiability"],
      founders: ["Jane Doe", "John Smith"],
      chiefMentor: "Dr. Sustainability Advisor",
      companyMilestonesSummary: "5+ years of carbon intelligence.",
      credentials: ["GOTS Certified Partner"],
      contactInformation: {
        email: "support@easitex.com",
        phone: "+1 (555) 019-2834",
        address: "100 Green Textile Blvd",
      },
      whatsAppCommunityLink: "https://chat.whatsapp.com/test",
      linkedInLink: "https://linkedin.com/company/easitex",
    },
    adminToken
  );
  if (!companyUpdate.ok) {
    console.error("❌ PUT /api/admin/company failed:", companyUpdate.json);
    process.exit(1);
  }
  console.log("✅ PUT /api/admin/company passed.");

  // ── TEST 4: Chief Mentor ──
  console.log("\nTEST 4: Testing Chief Mentor (GET & PUT)...");
  const mentorGet = await req("/api/public/mentor");
  if (!mentorGet.ok) {
    console.error("❌ GET /api/public/mentor failed:", mentorGet.json);
    process.exit(1);
  }

  const mentorUpdate = await req(
    "/api/admin/mentor",
    "PUT",
    {
      name: "Dr. Sustainability Advisor",
      designation: "Chief Sustainability Mentor",
      bio: "Former EU Commission Eco-design Specialist.",
      profileImage: "https://example.com/mentor.jpg",
      linkedinUrl: "https://linkedin.com/in/chiefmentor",
      credentials: ["PhD Environmental Science"],
      displayOrder: 1,
      isPublished: true,
    },
    adminToken
  );
  if (!mentorUpdate.ok) {
    console.error("❌ PUT /api/admin/mentor failed:", mentorUpdate.json);
    process.exit(1);
  }
  console.log("✅ Chief Mentor APIs passed.");

  // ── TEST 5: Milestones CRUD ──
  console.log("\nTEST 5: Testing Milestones CRUD...");
  const createMilestone = await req(
    "/api/admin/milestones",
    "POST",
    {
      title: "Platform Launch 2026",
      description: "Launched automated ESPR assessment engine.",
      date: "2026",
      order: 1,
      isPublished: true,
    },
    adminToken
  );
  if (!createMilestone.ok) {
    console.error("❌ POST /api/admin/milestones failed:", createMilestone.json);
    process.exit(1);
  }
  const milestoneId = createMilestone.json.data._id;
  console.log("✅ Milestone created ID:", milestoneId);

  const getMilestones = await req("/api/public/milestones");
  if (!getMilestones.ok || getMilestones.json.data.length === 0) {
    console.error("❌ GET /api/public/milestones failed:", getMilestones.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/milestones passed.");

  // ── TEST 6: Founders / Team CRUD ──
  console.log("\nTEST 6: Testing Founders / Team CRUD...");
  const createFounder = await req(
    "/api/admin/founders",
    "POST",
    {
      name: "Dr. Ellen Vance",
      designation: "Co-Founder & Chief Scientist",
      shortBio: "PhD in Textile Chemistry & Environmental Engineering.",
      fullBio: "Led textile LCA frameworks across European mills.",
      profileImage: "https://example.com/ellen.jpg",
      linkedinUrl: "https://linkedin.com/in/ellenvance",
      credentials: ["ISO 14040 Certified Lead Auditor"],
      order: 1,
      isPublished: true,
    },
    adminToken
  );
  if (!createFounder.ok) {
    console.error("❌ POST /api/admin/founders failed:", createFounder.json);
    process.exit(1);
  }
  const founderId = createFounder.json.data._id;
  console.log("✅ Founder created ID:", founderId);

  const getFounders = await req("/api/public/founders");
  if (!getFounders.ok || getFounders.json.data.length === 0) {
    console.error("❌ GET /api/public/founders failed:", getFounders.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/founders passed.");

  // ── TEST 7: Credentials CRUD ──
  console.log("\nTEST 7: Testing Credentials CRUD...");
  const createCred = await req(
    "/api/admin/credentials",
    "POST",
    {
      title: "GOTS Partner Certification",
      description: "Global Organic Textile Standard technology integration audit.",
      organization: "Global Standard gGmbH",
      credentialType: "CERTIFICATION",
      externalVerificationUrl: "https://global-standard.org",
      verificationStatus: "THIRD_PARTY_AUDITED",
      order: 1,
      isPublished: true,
    },
    adminToken
  );
  if (!createCred.ok) {
    console.error("❌ POST /api/admin/credentials failed:", createCred.json);
    process.exit(1);
  }
  const credId = createCred.json.data._id;
  console.log("✅ Credential created ID:", credId);

  const getCreds = await req("/api/public/credentials");
  if (!getCreds.ok || getCreds.json.data.length === 0) {
    console.error("❌ GET /api/public/credentials failed:", getCreds.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/credentials passed.");

  // ── TEST 8: Services CRUD ──
  console.log("\nTEST 8: Testing Services CRUD...");
  const createSvc = await req(
    "/api/admin/services",
    "POST",
    {
      title: "Automated Life Cycle Assessment (LCA)",
      slug: "lca-calculator-service",
      category: "LCA",
      shortDescription: "Calculate ISO 14040/14044 compliant carbon, water, and energy footprints.",
      description: "Comprehensive cradle-to-gate environmental impact calculation for textile products.",
      features: ["Carbon Footprint (kg CO2e)", "Water Depletion (m3)", "Primary Energy Use (MJ)"],
      ctaText: "Calculate LCA",
      ctaRoute: "/lca-calculator",
      order: 1,
      isPublished: true,
    },
    adminToken
  );
  if (!createSvc.ok) {
    console.error("❌ POST /api/admin/services failed:", createSvc.json);
    process.exit(1);
  }
  const svcId = createSvc.json.data._id;
  console.log("✅ Service created ID:", svcId);

  const getSvcs = await req("/api/public/services?category=LCA");
  if (!getSvcs.ok || getSvcs.json.data.length === 0) {
    console.error("❌ GET /api/public/services failed:", getSvcs.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/services passed.");

  // ── TEST 9: Tutorial Videos CRUD ──
  console.log("\nTEST 9: Testing Tutorial Videos CRUD...");
  const createTut = await req(
    "/api/admin/tutorials",
    "POST",
    {
      title: "ESPR Compliance Overview Guide",
      description: "Step-by-step walkthrough of EU Ecodesign requirements.",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      youtubeVideoId: "dQw4w9WgXcQ",
      category: "COMPLIANCE",
      duration: "12:45",
      order: 1,
      isPublished: true,
    },
    adminToken
  );
  if (!createTut.ok) {
    console.error("❌ POST /api/admin/tutorials failed:", createTut.json);
    process.exit(1);
  }
  console.log("✅ Tutorial Video created.");

  const getTuts = await req("/api/public/tutorials");
  if (!getTuts.ok || getTuts.json.data.length === 0) {
    console.error("❌ GET /api/public/tutorials failed:", getTuts.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/tutorials passed.");

  // ── TEST 10: FAQs CRUD ──
  console.log("\nTEST 10: Testing FAQs CRUD...");
  const createFaq = await req(
    "/api/admin/faqs",
    "POST",
    {
      question: "What is a Digital Product Passport (DPP)?",
      answer: "A Digital Product Passport is an electronic record storing verifiable product composition, circularity, and compliance data mandated by the EU ESPR regulation.",
      category: "DPP",
      order: 1,
      isPublished: true,
    },
    adminToken
  );
  if (!createFaq.ok) {
    console.error("❌ POST /api/admin/faqs failed:", createFaq.json);
    process.exit(1);
  }
  console.log("✅ FAQ created.");

  const getFaqs = await req("/api/public/faqs");
  if (!getFaqs.ok || getFaqs.json.data.length === 0) {
    console.error("❌ GET /api/public/faqs failed:", getFaqs.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/faqs passed.");

  // ── TEST 11: Press Releases CRUD ──
  console.log("\nTEST 11: Testing Press Releases CRUD...");
  const createPress = await req(
    "/api/admin/press-releases",
    "POST",
    {
      title: "EasiTex Launches Phase 15 Public Marketing & AI Platform",
      summary: "Empowering textile manufacturers worldwide with transparent compliance tools.",
      content: "Full press release text describing platform capabilities and partnerships...",
      coverImage: "https://example.com/press.jpg",
      isPublished: true,
    },
    adminToken
  );
  if (!createPress.ok) {
    console.error("❌ POST /api/admin/press-releases failed:", createPress.json);
    process.exit(1);
  }
  const pressId = createPress.json.data._id;
  console.log("✅ Press Release created ID:", pressId);

  const getPress = await req(`/api/public/press-releases/${pressId}`);
  if (!getPress.ok) {
    console.error("❌ GET /api/public/press-releases/:id failed:", getPress.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/press-releases/:id passed.");

  // ── TEST 12: News Items & Most-Read Ranking ──
  console.log("\nTEST 12: Testing News Items & Most-Read Views...");
  const createNews = await req(
    "/api/admin/news",
    "POST",
    {
      title: "EU Commission Approves New Textile Recycled Content Thresholds",
      summary: "Official Directive update requires 25% minimum recycled fiber content by 2028.",
      aiSummary: "AI-assisted summary: EU sets binding recycled content targets for apparel.",
      sourceName: "EUR-Lex Official Law Portal",
      sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1781",
      category: "REGULATIONS",
      isFeatured: true,
      isPublished: true,
    },
    adminToken
  );
  if (!createNews.ok) {
    console.error("❌ POST /api/admin/news failed:", createNews.json);
    process.exit(1);
  }
  const newsId = createNews.json.data._id;
  console.log("✅ News Item created ID:", newsId);

  // Increment view
  const viewRes = await req(`/api/public/news/${newsId}/view`, "POST");
  if (!viewRes.ok || viewRes.json.data.viewCount !== 1) {
    console.error("❌ POST /api/public/news/:id/view failed:", viewRes.json);
    process.exit(1);
  }
  console.log("✅ News view incremented to:", viewRes.json.data.viewCount);

  const getMostRead = await req("/api/public/news/most-read");
  if (!getMostRead.ok || getMostRead.json.data.length === 0) {
    console.error("❌ GET /api/public/news/most-read failed:", getMostRead.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/news/most-read passed.");

  // ── TEST 13: Social Links ──
  console.log("\nTEST 13: Testing Social Links...");
  const socialUpdate = await req(
    "/api/admin/social-links",
    "PUT",
    {
      whatsAppCommunity: "https://chat.whatsapp.com/testcommunity",
      linkedIn: "https://linkedin.com/company/easitex",
      youtube: "https://youtube.com/c/easitex",
      website: "https://easitex.com",
    },
    adminToken
  );
  if (!socialUpdate.ok || socialUpdate.json.data.whatsAppCommunity !== "https://chat.whatsapp.com/testcommunity") {
    console.error("❌ PUT /api/admin/social-links failed:", socialUpdate.json);
    process.exit(1);
  }
  console.log("✅ Social Links updated.");

  const socialGet = await req("/api/public/social-links");
  if (!socialGet.ok) {
    console.error("❌ GET /api/public/social-links failed:", socialGet.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/social-links passed.");

  // ── TEST 14: Contact Form ──
  console.log("\nTEST 14: Testing Contact Inquiry Submission & Admin Review...");
  const contactSubmit = await req("/api/public/contact", "POST", {
    name: "Alex Mercer",
    email: "alex.mercer@biofab.de",
    phone: "+49 30 123456",
    organization: "BioFab Apparel Germany",
    subject: "LCA & DPP Enterprise Partnership Inquiry",
    message: "We would like to schedule an enterprise demonstration of the EasiTex LCA calculator.",
    serviceInterest: "LCA",
  });
  if (!contactSubmit.ok) {
    console.error("❌ POST /api/public/contact failed:", contactSubmit.json);
    process.exit(1);
  }
  const contactId = contactSubmit.json.data._id;
  console.log("✅ Contact submission created ID:", contactId);

  const adminContacts = await req("/api/admin/contact-submissions", "GET", null, adminToken);
  if (!adminContacts.ok || adminContacts.json.data.length === 0) {
    console.error("❌ GET /api/admin/contact-submissions failed:", adminContacts.json);
    process.exit(1);
  }
  console.log("✅ Admin contact submissions fetched.");

  const updateContactStatus = await req(
    `/api/admin/contact-submissions/${contactId}/status`,
    "PUT",
    {
      status: "IN_PROGRESS",
      adminNotes: "Assigned enterprise sales lead for demo schedule.",
    },
    adminToken
  );
  if (!updateContactStatus.ok || updateContactStatus.json.data.status !== "IN_PROGRESS") {
    console.error("❌ PUT /api/admin/contact-submissions/:id/status failed:", updateContactStatus.json);
    process.exit(1);
  }
  console.log("✅ Contact submission status updated.");

  // ── TEST 15: Legal Pages ──
  console.log("\nTEST 15: Testing Legal Pages (Privacy & Terms)...");
  const getPrivacy = await req("/api/public/legal/privacy");
  if (!getPrivacy.ok) {
    console.error("❌ GET /api/public/legal/privacy failed:", getPrivacy.json);
    process.exit(1);
  }
  console.log("✅ GET /api/public/legal/privacy passed.");

  const updateTerms = await req(
    "/api/admin/legal/terms",
    "PUT",
    {
      title: "EasiTex Enterprise Terms of Service",
      content: "These terms govern enterprise access to EasiTex compliance tools.",
      lastUpdated: new Date().toISOString(),
    },
    adminToken
  );
  if (!updateTerms.ok) {
    console.error("❌ PUT /api/admin/legal/terms failed:", updateTerms.json);
    process.exit(1);
  }
  console.log("✅ Legal terms updated.");

  // ── TEST 16: Non-Admin Authorization Guard Check ──
  console.log("\nTEST 16: Verifying Non-Admin User Cannot Modify Marketing Content...");
  const unauthorizedHero = await req(
    "/api/admin/hero",
    "PUT",
    { headline: "Hacked Headline" },
    normalToken
  );
  if (unauthorizedHero.status !== 403) {
    console.error("❌ Non-admin authorization guard failed. Expected 403 Forbidden, got:", unauthorizedHero.status);
    process.exit(1);
  }
  console.log("✅ Non-admin authorization check passed (403 Forbidden).");

  // Cleanup test items
  console.log("\nStep 17: Cleaning up test artifacts...");
  await req(`/api/admin/milestones/${milestoneId}`, "DELETE", null, adminToken);
  await req(`/api/admin/founders/${founderId}`, "DELETE", null, adminToken);
  await req(`/api/admin/credentials/${credId}`, "DELETE", null, adminToken);
  await req(`/api/admin/services/${svcId}`, "DELETE", null, adminToken);
  await req(`/api/admin/news/${newsId}`, "DELETE", null, adminToken);
  console.log("✅ Test artifacts cleaned up.");

  await mongoose.disconnect();
  console.log("✅ Disconnected from MongoDB.");
  console.log("\n🎉 ALL PHASE 15 PUBLIC MARKETING WEBSITE BACKEND INTEGRATION TESTS PASSED CLEANLY!");
}

runTests().catch((err) => {
  console.error("❌ Unexpected test runner error:", err);
  process.exit(1);
});
