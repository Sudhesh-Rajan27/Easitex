// ─────────────────────────────────────────────────
//  src/routes/forumAdminRoutes.js
//  Admin Forum Moderation Routes (/api/forum/admin)
// ─────────────────────────────────────────────────

import { Router } from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { resolveReportSchema } from "../validators/forumValidator.js";
import * as forumModerationController from "../controllers/forumModerationController.js";

const router = Router();
const adminOnly = authorize("ADMIN");

// All admin moderation routes require authentication & ADMIN role
router.use(authenticate, adminOnly);

// GET /api/forum/admin/reports — List reports
router.get("/reports", forumModerationController.getReports);

// PUT /api/forum/admin/reports/:id — Resolve report
router.put(
  "/reports/:id",
  validate(resolveReportSchema),
  forumModerationController.resolveReport
);

// PUT /api/forum/admin/posts/:id/hide — Hide post
router.put("/posts/:id/hide", forumModerationController.hidePost);

// PUT /api/forum/admin/comments/:id/hide — Hide comment
router.put("/comments/:id/hide", forumModerationController.hideComment);

export default router;
