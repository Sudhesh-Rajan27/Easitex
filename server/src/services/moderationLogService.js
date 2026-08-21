import ModerationLog from "../models/ModerationLog.js";

/**
 * Logs a moderation action into ModerationLog.
 *
 * @param {object} params
 * @param {string} params.entityType
 * @param {string} params.entityId
 * @param {string} params.action
 * @param {string} params.performedBy
 * @param {string} [params.previousStatus]
 * @param {string} [params.newStatus]
 * @param {string} [params.reason]
 * @param {object} [params.metadata]
 */
export const logModerationAction = async ({
  entityType,
  entityId,
  action,
  performedBy,
  previousStatus = null,
  newStatus = null,
  reason = null,
  metadata = {},
}) => {
  try {
    const log = await ModerationLog.create({
      entityType,
      entityId,
      action,
      performedBy,
      previousStatus,
      newStatus,
      reason,
      metadata,
    });
    return log;
  } catch (err) {
    console.error("[ModerationLog] Error writing log:", err.message);
    return null;
  }
};
