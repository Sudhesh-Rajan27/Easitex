import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import * as actionPlanController from "./controller.js";

const router = Router();

// ── Company Routes (COMPANY & ADMIN roles) ───────────────

router.post(
  "/generate",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  actionPlanController.generateActionPlan
);

router.post(
  "/regenerate",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  actionPlanController.regenerateActionPlan
);

router.get(
  "/progress",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  actionPlanController.getProgressSummary
);

router.get(
  "/upcoming",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  actionPlanController.getUpcomingTasks
);

router.put(
  "/task/:taskId",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  actionPlanController.updateTaskStatus
);

// Support both PUT and PATCH for task status
router.patch(
  "/task/:taskId",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  actionPlanController.updateTaskStatus
);

router.put(
  "/",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  actionPlanController.updateEntirePlan
);

router.get(
  "/",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  actionPlanController.getActionPlan
);

export default router;
