// ─────────────────────────────────────────────────
//  src/modules/regulation/routes.js
//  Regulation Center route definitions (Phase 10)
//  All routes prefixed with /api/regulations (set in app.js)
// ─────────────────────────────────────────────────

import { Router } from "express";

// ── Middleware ────────────────────────────────────
import authenticate from "../../middleware/authenticate.js";
import authorize    from "../../middleware/authorize.js";
import validate     from "../../middleware/validate.js";

// ── Validators ────────────────────────────────────
import {
  createRegulationSchema,
  updateRegulationSchema,
} from "./validator.js";

// ── Controller ────────────────────────────────────
import * as regulationController from "./controller.js";

const router = Router();

// ─────────────────────────────────────────────────
//  Public Routes
// ─────────────────────────────────────────────────

// GET /api/regulations
// List published regulations (paginated, searchable, filterable)
router.get("/", regulationController.listRegulations);

// GET /api/regulations/:code
// Single regulation detail by regulation code (e.g. EU-PPWR)
router.get("/:code", regulationController.getRegulationByCode);

// GET /api/regulations/:code/related
// Related published regulations
router.get("/:code/related", regulationController.getRelatedRegulations);

// ─────────────────────────────────────────────────
//  Admin-Only Routes
// ─────────────────────────────────────────────────

// POST /api/regulations — Create regulation (starts as DRAFT)
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createRegulationSchema),
  regulationController.createRegulation
);

// GET /api/regulations/admin/:id — Get any regulation by MongoDB ID
router.get(
  "/admin/:id",
  authenticate,
  authorize("ADMIN"),
  regulationController.adminGetRegulation
);

// PUT /api/regulations/:id — Update regulation
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(updateRegulationSchema),
  regulationController.updateRegulation
);

// PUT /api/regulations/:id/publish — Publish regulation
router.put(
  "/:id/publish",
  authenticate,
  authorize("ADMIN"),
  regulationController.publishRegulation
);

// PUT /api/regulations/:id/archive — Archive regulation
router.put(
  "/:id/archive",
  authenticate,
  authorize("ADMIN"),
  regulationController.archiveRegulation
);

// DELETE /api/regulations/:id — Hard delete (prefer archive)
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  regulationController.deleteRegulation
);

// POST /api/regulations/admin/migrate — Migrate legacy documents to Phase 10 schema [ADMIN]
// Idempotent: sets publicationStatus=PUBLISHED on all docs where it is missing.
router.post(
  "/admin/migrate",
  authenticate,
  authorize("ADMIN"),
  regulationController.migrateToPhase10
);

export default router;
