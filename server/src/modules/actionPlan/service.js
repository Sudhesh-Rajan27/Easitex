import ActionPlan from "./model.js";
import ApiError from "../../utils/ApiError.js";
import { getComplianceDashboard } from "../dashboard/service.js";
import { generateTasksFromDashboard } from "./taskGenerator.js";

const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

export const generateActionPlan = async (userId) => {
  const existing = await ActionPlan.findOne({ userId });
  if (existing) {
    return sanitize(existing);
  }

  const dashboard = await getComplianceDashboard(userId);
  const milestones = generateTasksFromDashboard(dashboard);

  const plan = await ActionPlan.create({
    userId,
    dashboardId: dashboard._id,
    generatedAt: new Date(),
    lastUpdated: new Date(),
    status: "IN_PROGRESS",
    overallProgress: 0,
    completedTasks: 0,
    pendingTasks: milestones.reduce((sum, m) => sum + m.tasks.length, 0),
    overdueTasks: 0,
    estimatedCompletion: "90 Days",
    milestones,
    completionHistory: [],
  });

  return sanitize(plan);
};

export const getActionPlan = async (userId) => {
  let plan = await ActionPlan.findOne({ userId }).lean();
  if (!plan) {
    plan = await generateActionPlan(userId);
  }
  return plan;
};

export const regenerateActionPlan = async (userId) => {
  await ActionPlan.findOneAndDelete({ userId });
  return await generateActionPlan(userId);
};

export const updateTaskStatus = async (userId, taskId, newStatus, updatedBy = "User") => {
  const plan = await ActionPlan.findOne({ userId });
  if (!plan) {
    throw new ApiError(404, "Action plan not found.");
  }

  let taskFound = false;
  let targetTask = null;

  plan.milestones.forEach((milestone) => {
    milestone.tasks.forEach((task) => {
      if (task.taskId === taskId) {
        taskFound = true;
        targetTask = task;
        task.status = newStatus;
        task.completedAt = newStatus === "COMPLETED" ? new Date() : null;
        task.updatedBy = updatedBy;
      }
    });
  });

  if (!taskFound) {
    throw new ApiError(404, `Task '${taskId}' not found in action plan.`);
  }

  if (newStatus === "COMPLETED") {
    plan.completionHistory.push({
      taskId,
      completedAt: new Date(),
      updatedBy,
    });
  }

  // Recalculate progress metrics
  let total = 0;
  let completed = 0;
  let pending = 0;

  plan.milestones.forEach((milestone) => {
    milestone.tasks.forEach((task) => {
      total++;
      if (task.status === "COMPLETED") completed++;
      else if (task.status === "PENDING" || task.status === "IN_PROGRESS") pending++;
    });
  });

  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
  plan.overallProgress = progress;
  plan.completedTasks = completed;
  plan.pendingTasks = pending;
  plan.lastUpdated = new Date();
  plan.status = completed === total && total > 0 ? "COMPLETED" : "IN_PROGRESS";

  await plan.save();
  return sanitize(plan);
};

export const updateEntirePlan = async (userId, data) => {
  delete data.userId;
  delete data._id;

  const plan = await ActionPlan.findOneAndUpdate(
    { userId },
    { $set: { ...data, lastUpdated: new Date() } },
    { returnDocument: "after", runValidators: true }
  );

  if (!plan) {
    throw new ApiError(404, "Action plan not found.");
  }

  return sanitize(plan);
};

export const getProgressSummary = async (userId) => {
  const plan = await getActionPlan(userId);
  let highPriorityRemaining = 0;

  plan.milestones.forEach((m) => {
    m.tasks.forEach((t) => {
      if (t.priority === "HIGH" && t.status !== "COMPLETED") {
        highPriorityRemaining++;
      }
    });
  });

  return {
    overallProgress: plan.overallProgress,
    completedTasks: plan.completedTasks,
    pendingTasks: plan.pendingTasks,
    overdueTasks: plan.overdueTasks || 0,
    highPriorityRemaining,
    status: plan.status,
    lastUpdated: plan.lastUpdated,
  };
};

export const getUpcomingTasks = async (userId) => {
  const plan = await getActionPlan(userId);
  const allTasks = [];

  plan.milestones.forEach((m) => {
    m.tasks.forEach((t) => {
      if (t.status !== "COMPLETED" && t.status !== "SKIPPED") {
        allTasks.push(t);
      }
    });
  });

  allTasks.sort((a, b) => a.dueDay - b.dueDay);
  return allTasks.slice(0, 5);
};

export const deleteActionPlan = async (userId) => {
  await ActionPlan.findOneAndDelete({ userId });
};
