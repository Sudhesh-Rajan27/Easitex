// ─────────────────────────────────────────────────
//  src/modules/knowledge/routes.js
//  Knowledge Hub routes (Phase 9)
//  Mounted at /api/knowledge-hub in app.js
// ─────────────────────────────────────────────────

import { Router } from "express";

// ── Middleware ────────────────────────────────────
import authenticate    from "../../middleware/authenticate.js";
import authorize       from "../../middleware/authorize.js";
import validate        from "../../middleware/validate.js";
import createUploader  from "../../config/upload.js";

// ── Validators ────────────────────────────────────
import { createArticleSchema, updateArticleSchema } from "./validator.js";

// ── Controller ────────────────────────────────────
import * as ctrl from "./controller.js";

const router = Router();

// Multer — cover images stored in src/uploads/knowledge-hub/ (max 5 MB)
const upload = createUploader("knowledge-hub");

// ─────────────────────────────────────────────────
//  PUBLIC ROUTES  (no authentication required)
// ─────────────────────────────────────────────────

/**
 * GET /api/knowledge-hub/articles
 * List published articles. Supports ?page, ?limit, ?search, ?category, ?contentType, ?tags, ?sort
 */
router.get("/articles", ctrl.listArticles);

/**
 * GET /api/knowledge-hub/articles/:slug
 * Retrieve a single published article by its URL slug.
 * Note: must come BEFORE /:id/related to avoid slug being treated as an ID.
 */
router.get("/articles/:slug", ctrl.getArticleBySlug);

/**
 * GET /api/knowledge-hub/articles/:id/related
 * Retrieve up to 4 related published articles (deterministic, no AI).
 */
router.get("/articles/:id/related", ctrl.getRelatedArticles);

// ─────────────────────────────────────────────────
//  ADMIN ROUTES  (ADMIN role required)
// ─────────────────────────────────────────────────

/**
 * GET /api/knowledge-hub/admin/articles
 * Admin — list all articles regardless of status (DRAFT / PUBLISHED / ARCHIVED).
 */
router.get(
  "/admin/articles",
  authenticate,
  authorize("ADMIN"),
  ctrl.adminListArticles
);

/**
 * GET /api/knowledge-hub/admin/articles/:id
 * Admin — retrieve a single article by MongoDB ID (any status).
 */
router.get(
  "/admin/articles/:id",
  authenticate,
  authorize("ADMIN"),
  ctrl.adminGetArticle
);

/**
 * POST /api/knowledge-hub/admin/articles
 * Admin — create a new article (starts in DRAFT status).
 * Supports optional cover image upload via multipart/form-data (field: coverImage).
 */
router.post(
  "/admin/articles",
  authenticate,
  authorize("ADMIN"),
  upload.single("coverImage"), // must precede validate() to populate req.body
  validate(createArticleSchema),
  ctrl.createArticle
);

/**
 * PUT /api/knowledge-hub/admin/articles/:id
 * Admin — update an existing article.
 */
router.put(
  "/admin/articles/:id",
  authenticate,
  authorize("ADMIN"),
  upload.single("coverImage"),
  validate(updateArticleSchema),
  ctrl.updateArticle
);

/**
 * PUT /api/knowledge-hub/admin/articles/:id/publish
 * Admin — transition DRAFT → PUBLISHED and trigger ChromaDB indexing.
 */
router.put(
  "/admin/articles/:id/publish",
  authenticate,
  authorize("ADMIN"),
  ctrl.publishArticle
);

/**
 * PUT /api/knowledge-hub/admin/articles/:id/archive
 * Admin — transition PUBLISHED → ARCHIVED.
 * Removes article from public listing and ChromaDB index.
 */
router.put(
  "/admin/articles/:id/archive",
  authenticate,
  authorize("ADMIN"),
  ctrl.archiveArticle
);

/**
 * DELETE /api/knowledge-hub/admin/articles/:id
 * Admin — hard-delete an article. Prefer archiving unless content must be destroyed.
 */
router.delete(
  "/admin/articles/:id",
  authenticate,
  authorize("ADMIN"),
  ctrl.deleteArticle
);

router.delete(
  "/articles/:id",
  authenticate,
  authorize("ADMIN"),
  ctrl.deleteArticle
);

export default router;
