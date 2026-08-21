// ─────────────────────────────────────────────────
//  src/modules/actionPlan/generator/milestoneGenerator.js
//  Milestone Generator Engine
// ─────────────────────────────────────────────────

/**
 * Groups tasks with timeline assignments into 3 structured 30-day milestones.
 *
 * @param {Array<object>} scheduledTasks
 * @returns {Array<object>} 3 Milestones containing assigned task arrays
 */
export const generateMilestones = (scheduledTasks) => {
  const m1Tasks = scheduledTasks.filter((t) => t.dueDay <= 30);
  const m2Tasks = scheduledTasks.filter((t) => t.dueDay > 30 && t.dueDay <= 60);
  const m3Tasks = scheduledTasks.filter((t) => t.dueDay > 60);

  return [
    {
      milestoneId: "M1",
      title: "Milestone 1 (Days 1–30): Urgent Regulatory & Reporting Mandates",
      timeframe: "Day 1-30",
      tasks: m1Tasks,
    },
    {
      milestoneId: "M2",
      title: "Milestone 2 (Days 31–60): Supply Chain & Digital Infrastructure",
      timeframe: "Day 31-60",
      tasks: m2Tasks,
    },
    {
      milestoneId: "M3",
      title: "Milestone 3 (Days 61–90): Long-term Sustainability & Resource Efficiency",
      timeframe: "Day 61-90",
      tasks: m3Tasks,
    },
  ];
};
