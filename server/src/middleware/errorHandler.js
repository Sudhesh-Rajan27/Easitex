// ─────────────────────────────────────────────────
//  src/middleware/errorHandler.js
//  Centralized Express error-handling middleware
// ─────────────────────────────────────────────────

import { errorResponse } from "../utils/response.js";

// ─────────────────────────────────────────────────
//  404 — No route matched
// ─────────────────────────────────────────────────

/**
 * notFound
 *
 * Catches any request that falls through all registered routes
 * and returns a standardized 404 response.
 *
 * Must be registered AFTER all route definitions.
 *
 * @type {import('express').RequestHandler}
 */
export const notFound = (_req, res) => {
  return errorResponse(res, "Route not found.", 404);
};

// ─────────────────────────────────────────────────
//  Global Error Handler
// ─────────────────────────────────────────────────

/**
 * errorHandler
 *
 * Catches every error forwarded via next(error) anywhere in the app.
 *
 * Responsibilities:
 *  • Normalizes Mongoose-specific errors (CastError, duplicate key, ValidationError)
 *  • Returns standardized error responses via errorResponse()
 *  • Logs full error details to the console in development
 *  • Hides internal stack traces from API clients in production
 *  • Never exposes sensitive data to clients
 *
 * Must be registered as the LAST middleware in app.js (4-argument signature).
 *
 * @type {import('express').ErrorRequestHandler}
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode ?? 500;
  let message    = err.message    ?? "Internal Server Error";
  let errors     = err.errors     ?? [];

  // ── Mongoose: invalid ObjectId ──────────────────
  if (err.name === "CastError") {
    statusCode = 400;
    message    = `Invalid value for field '${err.path}'.`;
    errors     = [];
  }

  // ── Mongoose: duplicate key (unique index violation) ──
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue ?? {})[0] ?? "field";
    message    = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
    errors     = [];
  }

  // ── Mongoose: schema validation errors ──────────
  if (err.name === "ValidationError") {
    statusCode = 422;
    message    = "Validation failed.";
    errors     = Object.values(err.errors ?? {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // ── Development: log full error to console ───────
  if (process.env.NODE_ENV !== "production") {
    console.error(`[ErrorHandler] ${err.name ?? "Error"}: ${message}`);
    if (err.stack) console.error(err.stack);
  }

  // ── Production: mask unexpected server errors ────
  const isOperational = err.isOperational ?? false;
  const safeMessage =
    isOperational || statusCode < 500 || process.env.NODE_ENV !== "production"
      ? message
      : "Internal Server Error";

  return errorResponse(res, safeMessage, statusCode, errors);
};
