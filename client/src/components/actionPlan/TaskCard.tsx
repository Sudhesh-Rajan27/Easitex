import React from "react";
import { Hourglass } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { ActionPlanTask, TaskStatus } from "../../services/actionPlanService";

interface TaskCardProps {
  task: ActionPlanTask;
  onSelect?: (task: ActionPlanTask) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onStatusChange }) => {
  let priorityVariant: "danger" | "warning" | "info" = "info";
  if (task.priority === "HIGH") priorityVariant = "danger";
  else if (task.priority === "MEDIUM") priorityVariant = "warning";

  let statusBg = "bg-gray-100 text-gray-700 border-gray-300";
  if (task.status === "COMPLETED") statusBg = "bg-emerald-50 text-emerald-800 border-emerald-300";
  else if (task.status === "IN_PROGRESS") statusBg = "bg-blue-50 text-blue-800 border-blue-300";
  else if (task.status === "SKIPPED") statusBg = "bg-amber-50 text-amber-800 border-amber-300";

  return (
    <div className="p-4 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] shadow-xs hover:shadow-md transition-all flex flex-col justify-between h-full">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-[var(--cream)] text-[0.65rem] font-bold text-[var(--ink)] border border-[var(--border-dk)] rounded">
                {task.taskId}
              </span>
              <Badge variant={priorityVariant}>{task.priority}</Badge>
              <span className="text-[0.65rem] font-semibold text-[#5a6e5c] uppercase">
                {task.category}
              </span>
            </div>
            <h4 className="font-serif-display text-sm text-[var(--ink)] pt-1">
              {task.title}
            </h4>
          </div>
        </div>

        <p className="text-xs text-[#5a6e5c] line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      </div>

      <div className="pt-3 border-t border-[var(--border-dk)] flex items-center justify-between text-xs mt-4">
        <div className="flex items-center gap-1.5 text-[0.68rem] text-[#5a6e5c]">
          <Hourglass className="w-3.5 h-3.5 text-[var(--sage)] shrink-0" />
          <span className="font-medium">{task.estimatedHours}h est</span>
        </div>

        {/* Quick Status Select — Pinned strictly at bottom right end */}
        <select
          value={task.status}
          onChange={(e) => {
            e.stopPropagation();
            onStatusChange(task.taskId, e.target.value as TaskStatus);
          }}
          onClick={(e) => e.stopPropagation()}
          className={`text-[0.68rem] font-bold px-2.5 py-1 rounded border transition-colors cursor-pointer outline-none ml-auto shrink-0 ${statusBg}`}
        >
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="SKIPPED">Skipped</option>
        </select>
      </div>
    </div>
  );
};
