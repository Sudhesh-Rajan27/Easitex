import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import * as dashboardController from "./controller.js";

const router = Router();

// ── Company Routes (COMPANY & ADMIN roles) ───────────────

router.post(
  "/generate",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dashboardController.generateDashboard
);

router.post(
  "/refresh",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dashboardController.refreshDashboard
);

router.get(
  "/summary",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dashboardController.getSummary
);

router.get(
  "/regulations",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dashboardController.getRegulations
);

router.get(
  "/missing",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dashboardController.getMissingRequirements
);

router.get(
  "/strengths",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dashboardController.getStrengths
);

router.get(
  "/improvements",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dashboardController.getImprovementAreas
);

router.get(
  "/",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dashboardController.getDashboard
);

export default router;
