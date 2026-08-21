// ─────────────────────────────────────────────────
//  src/modules/actionPlan/generator/timelineGenerator.js
//  Timeline & Due Day Generator
// ─────────────────────────────────────────────────

/**
 * Assigns unique task IDs and due days (Days 1–90) based on task priority.
 *
 * @param {Array<object>} tasks
 * @returns {Array<object>} Tasks with assigned taskId and dueDay
 */
export const assignTimeline = (tasks) => {
  let taskIdCounter = 1;

  const highTasks   = tasks.filter((t) => t.priority === "HIGH");
  const mediumTasks = tasks.filter((t) => t.priority === "MEDIUM");
  const lowTasks    = tasks.filter((t) => t.priority === "LOW");

  // Distribute HIGH priority tasks across Days 1-30
  highTasks.forEach((t, i) => {
    t.taskId = `task_${taskIdCounter++}`;
    t.dueDay = Math.min(30, Math.round(10 + (i * 20) / Math.max(1, highTasks.length)));
  });

  // Distribute MEDIUM priority tasks across Days 31-60
  mediumTasks.forEach((t, i) => {
    t.taskId = `task_${taskIdCounter++}`;
    t.dueDay = Math.min(60, Math.round(40 + (i * 20) / Math.max(1, mediumTasks.length)));
  });

  // Distribute LOW priority tasks across Days 61-90
  lowTasks.forEach((t, i) => {
    t.taskId = `task_${taskIdCounter++}`;
    t.dueDay = Math.min(90, Math.round(70 + (i * 20) / Math.max(1, lowTasks.length)));
  });

  return [...highTasks, ...mediumTasks, ...lowTasks];
};
