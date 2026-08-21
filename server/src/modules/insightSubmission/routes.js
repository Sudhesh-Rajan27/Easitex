import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import validate from "../../middleware/validate.js";
import {
  createSubmissionSchema,
  updateSubmissionSchema,
  reviewSubmissionSchema,
} from "../../validators/insightValidator.js";
import * as insightSubmissionController from "./controller.js";

const router = Router();
const adminRouter = Router();

const allRoles = authorize("NORMAL", "COMPANY", "ADMIN");
const adminOnly = authorize("ADMIN");

// ── Contributor routes (prefixed /api/insights/submissions) ──
router.use(authenticate, allRoles);

router.post("/", validate(createSubmissionSchema), insightSubmissionController.create);
router.get("/my", insightSubmissionController.listMy);
router.get("/my-submissions", insightSubmissionController.listMy);
router.get("/:id", insightSubmissionController.getById);
router.get("/my-submissions/:id", insightSubmissionController.getById);
router.put("/:id", validate(updateSubmissionSchema), insightSubmissionController.update);
router.patch("/:id", validate(updateSubmissionSchema), insightSubmissionController.update);
router.put("/my-submissions/:id", validate(updateSubmissionSchema), insightSubmissionController.update);
router.patch("/my-submissions/:id", validate(updateSubmissionSchema), insightSubmissionController.update);

// ── Admin moderation routes (prefixed /api/admin/insights/submissions or /api/admin/insights) ──
adminRouter.use(authenticate, adminOnly);

adminRouter.get("/", insightSubmissionController.adminListAll);
adminRouter.get("/:id", insightSubmissionController.adminGetById);
adminRouter.put("/:id/approve", validate(reviewSubmissionSchema), insightSubmissionController.adminApprove);
adminRouter.patch("/:id/approve", validate(reviewSubmissionSchema), insightSubmissionController.adminApprove);
adminRouter.put("/:id/reject", validate(reviewSubmissionSchema), insightSubmissionController.adminReject);
adminRouter.patch("/:id/reject", validate(reviewSubmissionSchema), insightSubmissionController.adminReject);
adminRouter.put("/:id/archive", validate(reviewSubmissionSchema), insightSubmissionController.adminArchive);
adminRouter.patch("/:id/archive", validate(reviewSubmissionSchema), insightSubmissionController.adminArchive);
adminRouter.delete("/:id", insightSubmissionController.adminDelete);

adminRouter.put("/:id/sources/:sourceIndex/verify", insightSubmissionController.adminVerifySource);
adminRouter.patch("/:id/sources/:sourceIndex/verify", insightSubmissionController.adminVerifySource);
adminRouter.put("/:id/sources/:sourceIndex/reject", insightSubmissionController.adminRejectSource);
adminRouter.patch("/:id/sources/:sourceIndex/reject", insightSubmissionController.adminRejectSource);
adminRouter.post("/:id/index", insightSubmissionController.adminRetriggerIndex);
adminRouter.post("/:id/reindex", insightSubmissionController.adminRetriggerIndex);

export { router as insightSubmissionRoutes, adminRouter as insightSubmissionAdminRoutes };
export default router;
