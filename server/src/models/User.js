// ─────────────────────────────────────────────────
//  src/models/User.js
//  Mongoose User schema & model
// ─────────────────────────────────────────────────

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { ROLES } from "../constants/roles.js";

const { Schema, model } = mongoose;

// ── Schema Definition ────────────────────────────

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false, // Excluded from query results by default
    },

    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.NORMAL,
    },

    profileImage: {
      type: String,
      default: null,
    },

    companyName: {
      type: String,
      default: null,
      trim: true,
    },

    industry: {
      type: String,
      default: null,
      trim: true,
    },

    country: {
      type: String,
      default: null,
      trim: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    emailVerificationOTP: {
      type: String,
      default: null,
    },

    emailVerificationExpires: {
      type: Date,
      default: null,
    },

    resetOTP: {
      type: String,
      default: null,
    },

    resetOTPExpires: {
      type: Date,
      default: null,
    },

    canContribute: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Adds createdAt & updatedAt automatically
  }
);

// ── Pre-save Hook — Hash password before saving ──

userSchema.pre("save", async function () {
  // Only hash if the password field was modified
  if (!this.isModified("password")) return;

  const saltRounds = 12;
  this.password = await bcrypt.hash(this.password, saltRounds);
});

// ── Instance Method — Compare plain text with hashed ──

/**
 * Compares a plain-text password against the stored hash.
 * @param {string} candidatePassword - The password provided by the user.
 * @returns {Promise<boolean>}
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Export ───────────────────────────────────────

const User = model("User", userSchema);

export default User;
