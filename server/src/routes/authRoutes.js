// ─────────────────────────────────────────────────
//  src/routes/authRoutes.js
//  Auth route definitions
//  All routes are prefixed with /api/auth (set in app.js)
// ─────────────────────────────────────────────────

import { Router } from "express";

// ── Middleware ────────────────────────────────────
import validate      from "../middleware/validate.js";
import authenticate  from "../middleware/authenticate.js";
import asyncHandler  from "../utils/asyncHandler.js";


// ── Validators ────────────────────────────────────
import { registerSchema }      from "../validators/auth/registerValidator.js";
import { loginSchema }         from "../validators/auth/loginValidator.js";
import { updateProfileSchema } from "../validators/auth/updateProfileValidator.js";
import { changePasswordSchema } from "../validators/auth/changePasswordValidator.js";

// ── Controllers ───────────────────────────────────
import * as authController from "../controllers/authController.js";

const router = Router();

// ─────────────────────────────────────────────────
//  Public Routes  (no authentication required)
// ─────────────────────────────────────────────────

// Sanity check
router.get("/health", (_req, res) =>
  res.json({ success: true, message: "Auth routes are reachable." })
);

// POST /api/auth/register
router.post("/register", validate(registerSchema), authController.register);

// POST /api/auth/login
router.post("/login", validate(loginSchema), authController.login);

// POST /api/auth/logout
router.post("/logout", authController.logout);

// POST /api/auth/forgot-password
router.post("/forgot-password", authController.forgotPassword);

// POST /api/auth/reset-password
router.post("/reset-password", authController.resetPassword);

// POST /api/auth/verify-email
router.post("/verify-email", authController.verifyEmail);

// ─────────────────────────────────────────────────
//  Protected Routes  (JWT required via authenticate)
// ─────────────────────────────────────────────────

// GET  /api/auth/me
router.get("/me", authenticate, authController.getProfile);

// GET  /api/auth/profile
router.get("/profile", authenticate, authController.getProfile);

// PUT  /api/auth/profile
router.put("/profile", authenticate, authController.updateProfile);

// PUT  /api/auth/change-password
router.put(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

// ── Dev-only: promote any user to ADMIN (for integration tests) ───────────
// Only active when NODE_ENV !== "production"
if (process.env.NODE_ENV !== "production") {
  router.post("/dev-promote", authenticate, asyncHandler(async (req, res) => {
    const User = (await import("../models/User.js")).default;
    const { userId } = req.body;
    const id = userId || req.user.id;
    const user = await User.findByIdAndUpdate(
      id,
      { $set: { role: "ADMIN" } },
      { returnDocument: "after" }
    ).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    return res.json({ success: true, message: "User promoted to ADMIN.", data: user });
  }));
}

export default router;
