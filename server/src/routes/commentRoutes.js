// ─────────────────────────────────────────────────
//  src/routes/commentRoutes.js
//  Forum Comments & Comment Likes Routes
// ─────────────────────────────────────────────────

import { Router } from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import {
  createCommentSchema,
  updateCommentSchema,
} from "../validators/forumValidator.js";
import * as commentController from "../controllers/commentController.js";

const router = Router();
const allRoles = authorize("NORMAL", "COMPANY", "ADMIN");

// ── Comment CRUD ──────────────────────────────────
// POST /api/forum/posts/:postId/comments — Add comment
router.post(
  "/posts/:postId/comments",
  authenticate,
  allRoles,
  validate(createCommentSchema),
  commentController.addComment
);

// GET /api/forum/posts/:postId/comments — List comments for a post
router.get(
  "/posts/:postId/comments",
  authenticate,
  allRoles,
  commentController.getComments
);

// PUT /api/forum/comments/:id — Update comment
router.put(
  "/comments/:id",
  authenticate,
  allRoles,
  validate(updateCommentSchema),
  commentController.updateComment
);

// DELETE /api/forum/comments/:id — Delete comment
router.delete(
  "/comments/:id",
  authenticate,
  allRoles,
  commentController.deleteComment
);

// ── Comment Likes ─────────────────────────────────
// POST /api/forum/comments/:id/like — Like comment
router.post(
  "/comments/:id/like",
  authenticate,
  allRoles,
  commentController.likeComment
);

// DELETE /api/forum/comments/:id/like — Unlike comment
router.delete(
  "/comments/:id/like",
  authenticate,
  allRoles,
  commentController.unlikeComment
);

export default router;
