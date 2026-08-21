// ─────────────────────────────────────────────────
//  src/routes/forumRoutes.js
//  Forum Post, Search, Like & Reporting Routes
// ─────────────────────────────────────────────────

import { Router } from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import {
  createPostSchema,
  updatePostSchema,
  createReportSchema,
} from "../validators/forumValidator.js";
import * as forumController from "../controllers/forumController.js";

const router = Router();
const allRoles = authorize("NORMAL", "COMPANY", "ADMIN");

// ── Search Posts ──────────────────────────────────
// GET /api/forum/search
router.get("/search", authenticate, allRoles, forumController.searchPosts);

// ── Post CRUD ─────────────────────────────────────
// POST /api/forum/posts — Create Post
router.post(
  "/posts",
  authenticate,
  allRoles,
  validate(createPostSchema),
  forumController.createPost
);

// GET /api/forum/posts — List Posts
router.get("/posts", authenticate, allRoles, forumController.getPosts);

// GET /api/forum/posts/:id — Get Single Post
router.get("/posts/:id", authenticate, allRoles, forumController.getPostById);

// PUT /api/forum/posts/:id — Update Post
router.put(
  "/posts/:id",
  authenticate,
  allRoles,
  validate(updatePostSchema),
  forumController.updatePost
);

// DELETE /api/forum/posts/:id — Delete Post (Soft Delete)
router.delete("/posts/:id", authenticate, allRoles, forumController.deletePost);

// ── Post Likes ────────────────────────────────────
// POST /api/forum/posts/:id/like — Like Post
router.post("/posts/:id/like", authenticate, allRoles, forumController.likePost);

// DELETE /api/forum/posts/:id/like — Unlike Post
router.delete("/posts/:id/like", authenticate, allRoles, forumController.unlikePost);

// ── Content Reporting ─────────────────────────────
// POST /api/forum/reports — Report Inappropriate Content
router.post(
  "/reports",
  authenticate,
  allRoles,
  validate(createReportSchema),
  forumController.reportContent
);

export default router;
