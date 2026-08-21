import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import * as moderationController from "./controller.js";

const adminRouter = Router();

adminRouter.use(authenticate, authorize("ADMIN"));

adminRouter.get("/summary", moderationController.getSummary);
adminRouter.get("/logs", moderationController.getLogs);

export { adminRouter as moderationAdminRoutes };
export default adminRouter;
