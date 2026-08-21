// ─────────────────────────────────────────────────
//  src/modules/community/routes.js
//  Community Forum route definitions
//  All routes are prefixed with /api/community (set in app.js)
// ─────────────────────────────────────────────────

import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize    from "../../middleware/authorize.js";
import validate     from "../../middleware/validate.js";
import {
  createPostSchema,
  updatePostSchema,
  createCommentSchema,
  updateCommentSchema,
} from "./validator.js";
import * as communityController from "./controller.js";

const router = Router();

const allRoles = authorize("NORMAL", "COMPANY", "ADMIN");

// ── 1. Posts ──────────────────────────────────────

// POST /api/community/posts — Create new post
router.post(
  "/posts",
  authenticate,
  allRoles,
  validate(createPostSchema),
  communityController.createPost
);

// GET /api/community/posts — List posts (supports pagination, search, category)
router.get(
  "/posts",
  authenticate,
  allRoles,
  communityController.listPosts
);

// GET /api/community/posts/:id — View single post
router.get(
  "/posts/:id",
  authenticate,
  allRoles,
  communityController.getPostById
);

// PUT /api/community/posts/:id — Update post (Owner or Admin)
router.put(
  "/posts/:id",
  authenticate,
  allRoles,
  validate(updatePostSchema),
  communityController.updatePost
);

// DELETE /api/community/posts/:id — Soft delete post (Owner or Admin)
router.delete(
  "/posts/:id",
  authenticate,
  allRoles,
  communityController.deletePost
);

// ── 2. Likes ──────────────────────────────────────

// POST /api/community/posts/:id/like — Toggle like on post (One like per user)
router.post(
  "/posts/:id/like",
  authenticate,
  allRoles,
  communityController.toggleLikePost
);

// ── 3. Comments ───────────────────────────────────

// POST /api/community/posts/:id/comments — Add comment to post
router.post(
  "/posts/:id/comments",
  authenticate,
  allRoles,
  validate(createCommentSchema),
  communityController.createComment
);

// GET /api/community/posts/:id/comments — List comments for a post
router.get(
  "/posts/:id/comments",
  authenticate,
  allRoles,
  communityController.listComments
);

// PUT /api/community/comments/:id — Update comment (Owner or Admin)
router.put(
  "/comments/:id",
  authenticate,
  allRoles,
  validate(updateCommentSchema),
  communityController.updateComment
);

// DELETE /api/community/comments/:id — Delete comment (Owner or Admin)
router.delete(
  "/comments/:id",
  authenticate,
  allRoles,
  communityController.deleteComment
);

// ── 4. Moderation (Admin Only) ────────────────────

const adminRouter = Router();
adminRouter.use(authenticate, authorize("ADMIN"));

// GET /api/admin/community/posts — List all posts (with filters)
adminRouter.get("/posts", communityController.adminListPosts);

// GET /api/admin/community/posts/:id — View any post by ID
adminRouter.get("/posts/:id", communityController.adminGetPostById);

// PUT /api/admin/community/posts/:id/approve — Approve post
adminRouter.put("/posts/:id/approve", communityController.approvePost);

// PUT /api/admin/community/posts/:id/reject — Reject post
adminRouter.put("/posts/:id/reject", communityController.rejectPost);

// PUT /api/admin/community/posts/:id/hide — Hide post
adminRouter.put("/posts/:id/hide", communityController.hidePost);

// PUT /api/admin/community/posts/:id/pin — Pin post
adminRouter.put("/posts/:id/pin", communityController.togglePinPost);

// DELETE /api/admin/community/posts/:id — Admin delete post
adminRouter.delete("/posts/:id", communityController.adminDeletePost);

// PUT /api/admin/community/comments/:id/hide — Admin hide comment
adminRouter.put("/comments/:id/hide", communityController.hideComment);

// DELETE /api/admin/community/comments/:id — Admin delete comment
adminRouter.delete("/comments/:id", communityController.deleteComment);

export { router as communityRoutes, adminRouter as communityAdminRoutes };
export default router;
