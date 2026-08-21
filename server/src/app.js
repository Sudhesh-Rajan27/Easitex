// ─────────────────────────────────────────────────
//  src/app.js
//  Express application — middleware + route registration
// ─────────────────────────────────────────────────

import path   from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors    from "cors";
import morgan  from "morgan";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Routes ────────────────────────────────────────
import authRoutes       from "./routes/authRoutes.js";
import userRoutes       from "./routes/userRoutes.js";
import knowledgeRoutes  from "./modules/knowledge/routes.js";
import regulationRoutes from "./modules/regulation/routes.js";
import assessmentRoutes from "./modules/assessment/routes.js";
import dashboardRoutes  from "./modules/dashboard/routes.js";
import actionPlanRoutes from "./modules/actionPlan/routes.js";
import lcaRoutes        from "./modules/lca/routes.js";
import dppRoutes        from "./modules/dpp/routes.js";
import * as dppController from "./modules/dpp/controller.js";
import forumRoutes      from "./routes/forumRoutes.js";
import commentRoutes    from "./routes/commentRoutes.js";
import forumAdminRoutes from "./routes/forumAdminRoutes.js";
import chatRoutes       from "./routes/chatRoutes.js";
import { contributorRoutes, contributorAdminRoutes } from "./modules/contributor/routes.js";
import { communityRoutes, communityAdminRoutes } from "./modules/community/routes.js";
import { insightSubmissionRoutes, insightSubmissionAdminRoutes } from "./modules/insightSubmission/routes.js";
import { publicMarketingRoutes, adminMarketingRoutes } from "./modules/marketing/routes.js";
import { moderationAdminRoutes } from "./modules/moderation/routes.js";


// ── Error Handling ────────────────────────────────
import { notFound, errorHandler } from "./middleware/errorHandler.js";

// ─────────────────────────────────────────────────
//  Application factory
// ─────────────────────────────────────────────────

const app = express();

// ── 1. CORS ───────────────────────────────────────
// Allow all origins in development; lock down CLIENT_ORIGIN in production.
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
    credentials: true,
  })
);

// ── 2. JSON Body Parser ───────────────────────────
app.use(express.json({ limit: "10mb" }));

// ── 3. URL-Encoded Body Parser ────────────────────
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── 3b. Static files — serve uploaded assets ──────
// Files are stored in src/uploads/ and accessible at /uploads/<path>
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── 4. HTTP Request Logger ────────────────────────
// "combined" (Apache format) in production, "dev" (colorized) in development.
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// ─────────────────────────────────────────────────
//  5. API Routes
// ─────────────────────────────────────────────────

// Root health-check (outside /api prefix intentionally)
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "EasiTex API is running 🚀",
    version: "1.0.0",
  });
});

// Auth module — /api/auth
app.use("/api/auth", authRoutes);

// Users module — /api/users
app.use("/api/users", userRoutes);

// Contributor access requests
app.use("/api/contributors", contributorRoutes);
app.use("/api/admin/contributors", contributorAdminRoutes);

// Insights user contribution submissions
app.use("/api/insights/submissions", insightSubmissionRoutes);
app.use("/api/admin/insights/submissions", insightSubmissionAdminRoutes);
app.use("/api/admin/insights", insightSubmissionAdminRoutes);

// Admin Moderation Dashboard & Audit Logs
app.use("/api/admin/moderation", moderationAdminRoutes);

// Marketing & Public content routes
app.use("/api/public", publicMarketingRoutes);
app.use("/api/admin", adminMarketingRoutes);

// Knowledge Hub — /api/knowledge-hub
app.use("/api/knowledge-hub", knowledgeRoutes);

// Backward-compatibility alias (keeps old /api/knowledge working)
app.use("/api/knowledge", knowledgeRoutes);


// Regulation Center — /api/regulations
app.use("/api/regulations", regulationRoutes);

// Compliance Assessment — /api/assessment & /api/company-assessment
app.use("/api/assessment", assessmentRoutes);
app.use("/api/company-assessment", assessmentRoutes);

// Compliance Dashboard — /api/dashboard & /api/compliance-dashboard
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/compliance-dashboard", dashboardRoutes);

// 90-Day Action Plan — /api/action-plan
app.use("/api/action-plan", actionPlanRoutes);

// Life Cycle Assessment — /api/lca
app.use("/api/lca", lcaRoutes);

// Digital Product Passport — /api/dpp & Public Passport /public/passport/:passportNumber
app.use("/api/dpp", dppRoutes);
app.get("/public/passport/:passportNumber", dppController.getPublicPassport);

// Community Forum — /api/forum & /api/community
app.use("/api/forum/admin", forumAdminRoutes);
app.use("/api/forum", forumRoutes);
app.use("/api/forum", commentRoutes);

app.use("/api/community", communityRoutes);
app.use("/api/admin/community", communityAdminRoutes);

// AI Compliance Assistant — /api/chat
app.use("/api/chat", chatRoutes);

// Register additional module routes here as the project grows:
// app.use("/api/assessment",  assessmentRoutes);
// app.use("/api/lca",         lcaRoutes);
// app.use("/api/dpp",         dppRoutes);
// app.use("/api/community",   communityRoutes);
// app.use("/api/regulations", regulationRoutes);

// ─────────────────────────────────────────────────
//  6. 404 Handler  (must come after all routes)
// ─────────────────────────────────────────────────

app.use(notFound);

// ─────────────────────────────────────────────────
//  7. Global Error Handler  (must be last)
// ─────────────────────────────────────────────────

app.use(errorHandler);

export default app;
