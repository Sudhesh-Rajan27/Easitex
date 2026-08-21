/**
 * Phase 9 — Knowledge Hub Backend Verification
 * All test operations go through the Express HTTP API.
 * Admin promotion is done via a server-side helper endpoint (or falls back
 * to registering with role=NORMAL then using an existing seeded ADMIN).
 *
 * Tested scenarios:
 *  1.  NORMAL user is blocked from admin create (403)
 *  2.  Admin creates article → status: DRAFT
 *  3.  Admin can update article (tags, summary)
 *  4.  Admin can publish article → status: PUBLISHED
 *  5.  Public list returns only PUBLISHED articles
 *  6.  Filter by contentType=EDUCATIONAL_ARTICLE works
 *  7.  Filter by category=REGULATIONS works
 *  8.  Search ?search=ESPR returns results
 *  9.  Get by slug returns full content
 * 10.  Related articles endpoint responds successfully
 * 11.  Admin can archive article → status: ARCHIVED
 * 12.  Archived article returns 404 on public slug endpoint
 * 13.  Admin list includes ARCHIVED articles
 * 14.  Admin can delete article
 */

const BASE = "http://localhost:5000/api";

let adminToken  = null;
let normalToken = null;
let articleId   = null;
let articleSlug = null;

let passed = 0;
let failed = 0;

const ok   = (label)         => { console.log(`  ✅  ${label}`); passed++; };
const fail = (label, reason) => { console.log(`  ❌  ${label}: ${JSON.stringify(reason).slice(0, 200)}`); failed++; };

const req = async (method, path, body = null, token = null) => {
  const opts = {
    method,
    headers: {
      "Content-Type":  "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  };
  const res  = await fetch(`${BASE}${path}`, opts);
  const json = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
};

async function setupAccounts() {
  const ts = Date.now();

  // 1. Register normal user
  const nEmail = `p9_normal_${ts}@test.com`;
  let r = await req("POST", "/auth/register", {
    fullName: "P9 Normal", email: nEmail, password: "Test@1234", role: "NORMAL",
  });
  normalToken = r.body.data?.token;
  if (!normalToken) throw new Error("Failed to register NORMAL user: " + JSON.stringify(r.body));

  // 2. Try to use the /auth/dev-admin endpoint (if it exists for test env)
  //    Otherwise register a temp user and use the promote-to-admin route
  const aEmail = `p9_admin_${ts}@test.com`;
  r = await req("POST", "/auth/register", {
    fullName: "P9 Admin", email: aEmail, password: "Test@1234", role: "NORMAL",
  });
  const adminUserId = r.body.data?.user?._id;
  const tempToken   = r.body.data?.token;

  // 3. Promote via internal test helper (POST /api/auth/dev-promote)
  //    This endpoint is ONLY available if the server exposes it.
  //    If not available, use an existing known admin account seeded in the DB.
  r = await req("POST", "/auth/dev-promote", { userId: adminUserId }, tempToken);
  if (r.status === 200) {
    // Re-login to get fresh token with updated role
    r = await req("POST", "/auth/login", { email: aEmail, password: "Test@1234" });
    adminToken = r.body.data?.token;
  } else {
    // Fallback: try known seeded admin email
    r = await req("POST", "/auth/login", { email: "admin@easitex.com", password: "Admin@1234" });
    if (r.status === 200 && r.body.data?.token) {
      adminToken = r.body.data?.token;
      console.log("  ℹ️  Using seeded admin account: admin@easitex.com");
    } else {
      throw new Error(
        "Could not obtain an ADMIN token. " +
        "Please ensure either /api/auth/dev-promote is available or admin@easitex.com is seeded."
      );
    }
  }
}

async function main() {
  console.log("=== Phase 9 – Knowledge Hub Backend Verification ===\n");

  try {
    await setupAccounts();
    ok("Auth: Created NORMAL + ADMIN test accounts");
  } catch (e) {
    fail("Auth setup", e.message);
    process.exit(1);
  }

  // ── 1. NORMAL user blocked from admin routes ──────────────────────────
  let r = await req("POST", "/knowledge-hub/admin/articles", {
    title:       "Unauthorized Article",
    summary:     "This should not be created by a NORMAL user.",
    content:     "Some content that is long enough to pass validation checks in the system.",
    contentType: "GUIDE",
    category:    "SUSTAINABILITY",
  }, normalToken);
  if (r.status === 403) {
    ok("NORMAL user blocked from admin create → 403 Forbidden");
  } else {
    fail("NORMAL user access control", `Expected 403, got ${r.status}: ${JSON.stringify(r.body)}`);
  }

  // ── 2. Admin creates article (starts DRAFT) ───────────────────────────
  r = await req("POST", "/knowledge-hub/admin/articles", {
    title:       "Understanding ESPR Textile Requirements 2026",
    summary:     "A comprehensive guide to the EU Ecodesign for Sustainable Products Regulation requirements for textile manufacturers.",
    content:     "# Understanding ESPR Textile Requirements\n\nThe EU Ecodesign for Sustainable Products Regulation (ESPR) fundamentally transforms how textile products must be designed, manufactured and documented. This guide covers the Digital Product Passport requirements, minimum recycled content thresholds, and mandatory durability criteria that apply to textile products placed on the EU market from 2026.\n\n## Key Requirements\n\n1. Digital Product Passport mandatory for all textile products above defined thresholds.\n2. Minimum recycled fibre content declarations.\n3. Microplastics shed rate reporting for synthetic textiles.\n4. Banned hazardous chemical substances aligned with EU Chemicals Strategy.\n5. Repairability index disclosure.\n\nCompliance timeline: manufacturers must begin DPP implementation by Q1 2027.",
    contentType: "EDUCATIONAL_ARTICLE",
    category:    "REGULATIONS",
    tags:        ["ESPR", "EU", "DPP", "2026", "Textile"],
  }, adminToken);

  if (r.status === 201 && r.body.success && r.body.data?.status === "DRAFT") {
    articleId   = r.body.data._id;
    articleSlug = r.body.data.slug;
    ok(`Create Article (DRAFT) → ID: ${articleId}, Slug: "${articleSlug}"`);
  } else {
    fail("Create Article", r.body);
    process.exit(1); // Cannot continue without an article
  }

  // ── 3. Update article ─────────────────────────────────────────────────
  r = await req("PUT", `/knowledge-hub/admin/articles/${articleId}`, {
    summary: "Comprehensive guide to the EU ESPR Regulation — updated for 2026 compliance requirements for textile manufacturers.",
    tags:    ["ESPR", "EU", "DPP", "2026", "Textile", "Compliance"],
  }, adminToken);
  if (r.status === 200 && r.body.success) {
    ok("Update Article → tags extended, summary updated");
  } else {
    fail("Update Article", r.body);
  }

  // ── 4. Publish article ────────────────────────────────────────────────
  r = await req("PUT", `/knowledge-hub/admin/articles/${articleId}/publish`, null, adminToken);
  if (r.status === 200 && r.body.success && r.body.data?.status === "PUBLISHED") {
    ok("Publish Article → Status: PUBLISHED");
  } else {
    fail("Publish Article", r.body);
  }

  // ── 5. Public list returns only PUBLISHED articles ────────────────────
  r = await req("GET", "/knowledge-hub/articles?page=1&limit=12");
  if (r.status === 200 && r.body.success && Array.isArray(r.body.data)) {
    const bad = r.body.data.filter((a) => a.status !== "PUBLISHED");
    if (bad.length === 0) {
      ok(`Public List → ${r.body.data.length} articles, all PUBLISHED ✓`);
    } else {
      fail("Public List — found non-PUBLISHED articles", bad.map((a) => a.status));
    }
  } else {
    fail("Public List", r.body);
  }

  // ── 6. Filter by contentType ──────────────────────────────────────────
  r = await req("GET", "/knowledge-hub/articles?contentType=EDUCATIONAL_ARTICLE");
  if (r.status === 200 && r.body.data?.length >= 1) {
    ok(`Filter contentType=EDUCATIONAL_ARTICLE → ${r.body.data.length} result(s)`);
  } else {
    fail("Filter by contentType", r.body);
  }

  // ── 7. Filter by category ─────────────────────────────────────────────
  r = await req("GET", "/knowledge-hub/articles?category=REGULATIONS");
  if (r.status === 200 && r.body.data?.length >= 1) {
    ok(`Filter category=REGULATIONS → ${r.body.data.length} result(s)`);
  } else {
    fail("Filter by category", r.body);
  }

  // ── 8. Search ─────────────────────────────────────────────────────────
  r = await req("GET", "/knowledge-hub/articles?search=ESPR");
  if (r.status === 200 && r.body.data?.length >= 1) {
    ok(`Search ?search=ESPR → ${r.body.data.length} result(s)`);
  } else {
    fail("Search", r.body);
  }

  // ── 9. Slug detail ────────────────────────────────────────────────────
  r = await req("GET", `/knowledge-hub/articles/${articleSlug}`);
  if (r.status === 200 && r.body.data?.slug === articleSlug && r.body.data?.content) {
    ok(`Get by Slug → "${r.body.data.title}" (with full content)`);
  } else {
    fail("Get by Slug", r.body);
  }

  // ── 10. Related articles ──────────────────────────────────────────────
  r = await req("GET", `/knowledge-hub/articles/${articleId}/related`);
  if (r.status === 200 && r.body.success) {
    ok(`Related Articles → ${r.body.data?.length ?? 0} related article(s)`);
  } else {
    fail("Related Articles", r.body);
  }

  // ── 11. Archive article ───────────────────────────────────────────────
  r = await req("PUT", `/knowledge-hub/admin/articles/${articleId}/archive`, null, adminToken);
  if (r.status === 200 && r.body.data?.status === "ARCHIVED") {
    ok("Archive Article → Status: ARCHIVED");
  } else {
    fail("Archive Article", r.body);
  }

  // ── 12. Archived article → 404 on public endpoint ────────────────────
  r = await req("GET", `/knowledge-hub/articles/${articleSlug}`);
  if (r.status === 404) {
    ok("Archived article returns 404 on public slug endpoint ✓");
  } else {
    fail("Archived article still accessible publicly", `Status: ${r.status}`);
  }

  // ── 13. Admin list includes ARCHIVED ─────────────────────────────────
  r = await req("GET", "/knowledge-hub/admin/articles?status=ARCHIVED", null, adminToken);
  const found = r.body.data?.some((a) => a._id === articleId);
  if (r.status === 200 && found) {
    ok("Admin List → Archived article visible to ADMIN ✓");
  } else {
    fail("Admin List (ARCHIVED)", r.body);
  }

  // ── 14. Delete article ────────────────────────────────────────────────
  r = await req("DELETE", `/knowledge-hub/admin/articles/${articleId}`, null, adminToken);
  if (r.status === 200 && r.body.success) {
    ok("Delete Article → Hard-deleted successfully");
  } else {
    fail("Delete Article", r.body);
  }

  console.log(`\n=== Final Results: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
