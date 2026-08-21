import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import validate from "../../middleware/validate.js";
import { createAssessmentSchema, updateAssessmentSchema } from "./validator.js";
import * as assessmentController from "./controller.js";

const router = Router();

// ── Company Routes (COMPANY role only) ───────────────

// GET /api/assessment/summary  — Return small assessment summary for Dashboard & AI
router.get(
  "/summary",
  authenticate,
  authorize("COMPANY"),
  assessmentController.getAssessmentSummary
);

// GET /api/assessment/regulations — Return applicable regulations list
router.get(
  "/regulations",
  authenticate,
  authorize("COMPANY"),
  assessmentController.getApplicableRegulations
);

// GET /api/assessment/progress — Return assessment completion percentage
router.get(
  "/progress",
  authenticate,
  authorize("COMPANY"),
  assessmentController.getAssessmentProgress
);

// GET /api/assessment/me & GET /api/assessment — Return complete assessment
router.get(
  "/me",
  authenticate,
  authorize("COMPANY"),
  assessmentController.getMyAssessment
);

router.get(
  "/",
  authenticate,
  authorize("COMPANY"),
  assessmentController.getMyAssessment
);

// POST /api/assessment — Create first assessment
router.post(
  "/",
  authenticate,
  authorize("COMPANY"),
  validate(createAssessmentSchema),
  assessmentController.createAssessment
);

// PUT /api/assessment — Edit assessment
router.put(
  "/",
  authenticate,
  authorize("COMPANY"),
  validate(updateAssessmentSchema),
  assessmentController.updateAssessment
);

// ── Admin Routes (ADMIN role only) ───────────────────

router.delete(
  "/",
  authenticate,
  authorize("ADMIN"),
  assessmentController.deleteAssessment
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  assessmentController.deleteAssessment
);

export default router;
