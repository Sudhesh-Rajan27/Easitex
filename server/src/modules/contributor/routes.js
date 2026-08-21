import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import validate from "../../middleware/validate.js";
import { createRequestSchema, reviewRequestSchema } from "../../validators/contributorValidator.js";
import * as contributorController from "./controller.js";

const router = Router();
const adminRouter = Router();

const allRoles = authorize("NORMAL", "COMPANY", "ADMIN");
const adminOnly = authorize("ADMIN");

// ── User contributor routes (prefixed /api/contributors) ──
router.post(
  "/request",
  authenticate,
  allRoles,
  validate(createRequestSchema),
  contributorController.requestAccess
);

router.get(
  "/status",
  authenticate,
  allRoles,
  contributorController.getStatus
);

router.get(
  "/my-request",
  authenticate,
  allRoles,
  contributorController.getMyRequest
);

// ── Admin contributor routes (prefixed /api/admin/contributors) ──
adminRouter.use(authenticate, adminOnly);

// Sub-path requests
adminRouter.get("/requests", contributorController.listRequests);
adminRouter.get("/requests/:id", contributorController.getRequestById);
adminRouter.put("/requests/:id/approve", validate(reviewRequestSchema), contributorController.approveRequest);
adminRouter.patch("/requests/:id/approve", validate(reviewRequestSchema), contributorController.approveRequest);
adminRouter.put("/requests/:id/reject", validate(reviewRequestSchema), contributorController.rejectRequest);
adminRouter.patch("/requests/:id/reject", validate(reviewRequestSchema), contributorController.rejectRequest);
adminRouter.put("/requests/:id/suspend", validate(reviewRequestSchema), contributorController.suspendRequest);
adminRouter.patch("/requests/:id/suspend", validate(reviewRequestSchema), contributorController.suspendRequest);

// Direct ID routes
adminRouter.get("/", contributorController.listRequests);
adminRouter.get("/:id", contributorController.getRequestById);
adminRouter.put("/:id/approve", validate(reviewRequestSchema), contributorController.approveRequest);
adminRouter.patch("/:id/approve", validate(reviewRequestSchema), contributorController.approveRequest);
adminRouter.put("/:id/reject", validate(reviewRequestSchema), contributorController.rejectRequest);
adminRouter.patch("/:id/reject", validate(reviewRequestSchema), contributorController.rejectRequest);
adminRouter.put("/:id/suspend", validate(reviewRequestSchema), contributorController.suspendRequest);
adminRouter.patch("/:id/suspend", validate(reviewRequestSchema), contributorController.suspendRequest);
adminRouter.put("/:userId/revoke", validate(reviewRequestSchema), contributorController.revokeStatus);
adminRouter.patch("/:userId/revoke", validate(reviewRequestSchema), contributorController.revokeStatus);

export { router as contributorRoutes, adminRouter as contributorAdminRoutes };
export default router;
