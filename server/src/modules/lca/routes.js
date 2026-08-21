import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import * as lcaController from "./controller.js";

const router = Router();

// ── Company & Admin Routes ──────────────────────────

router.post(
  "/calculate",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  lcaController.createLCAReport
);

router.post(
  "/",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  lcaController.createLCAReport
);

router.get(
  "/summary",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  lcaController.getLCASummary
);

router.get(
  "/compare",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  lcaController.compareLCAReports
);

router.get(
  "/:id",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  lcaController.getLCAReportById
);

router.put(
  "/:id",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  lcaController.updateLCAReport
);

router.delete(
  "/:id",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  lcaController.deleteLCAReport
);

router.get(
  "/",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  lcaController.getMyLCAReports
);

export default router;
