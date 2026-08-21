import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import * as dppController from "./controller.js";

const router = Router();

// ── Public Unauthenticated Endpoint (Accessed via QR code) ───
router.get("/public/:passportNumber", dppController.getPublicPassport);

// ── Company & Admin Protected Routes ─────────────────

router.post(
  "/generate",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dppController.generatePassport
);

router.post(
  "/",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dppController.generatePassport
);

router.post(
  "/:id/regenerate",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dppController.regeneratePassport
);

router.post(
  "/:id/qrcode",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dppController.generateQRCode
);

router.get(
  "/:id",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dppController.getPassportById
);

router.put(
  "/:id",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dppController.updatePassport
);

router.delete(
  "/:id",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dppController.deletePassport
);

router.get(
  "/",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  dppController.getMyPassports
);

export default router;
