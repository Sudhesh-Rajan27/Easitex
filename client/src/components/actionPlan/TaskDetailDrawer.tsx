import React from "react";
import { X, ShieldCheck, Play, CheckCircle, SkipForward } from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import type { ActionPlanTask, TaskStatus } from "../../services/actionPlanService";

interface DrawerProps {
  isOpen: boolean;
  task: ActionPlanTask | null;
  onClose: () => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  isUpdating: boolean;
}

export const TaskDetailDrawer: React.FC<DrawerProps> = ({
  isOpen,
  task,
  onClose,
  onStatusChange,
  isUpdating,
}) => {
  if (!isOpen || !task) return null;

  let priorityVariant: "danger" | "warning" | "info" = "info";
  if (task.priority === "HIGH") priorityVariant = "danger";
  else if (task.priority === "MEDIUM") priorityVariant = "warning";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[var(--ink)]/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between p-6 space-y-6 overflow-y-auto animate-in slide-in-from-right duration-300">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-[var(--border-dk)] pb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 bg-[var(--cream)] text-[0.65rem] font-bold text-[var(--ink)] border border-[var(--border-dk)] rounded">
                  {task.taskId}
                </span>
                <Badge variant={priorityVariant}>{task.priority} PRIORITY</Badge>
              </div>
              <h3 className="font-serif-display text-xl text-[var(--ink)]">{task.title}</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-[var(--ink)] rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Details */}
          <div className="space-y-4 text-xs">
            <div>
              <span className="font-bold uppercase text-[0.65rem] text-[#5a6e5c] block mb-1">
                Task Description & Rationale
              </span>
              <p className="text-[var(--ink)] bg-[var(--cream)] p-3 rounded-[var(--r)] border border-[var(--border-dk)] leading-relaxed">
                {task.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 rounded-[var(--r)]">
                <span className="text-[0.65rem] text-[#5a6e5c] block font-semibold">Category</span>
                <span className="font-semibold text-[var(--ink)]">{task.category}</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-[var(--r)]">
                <span className="text-[0.65rem] text-[#5a6e5c] block font-semibold">Priority</span>
                <span className="font-semibold text-[var(--ink)]">{task.priority}</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-[var(--r)]">
                <span className="text-[0.65rem] text-[#5a6e5c] block font-semibold">Estimated Effort</span>
                <span className="font-semibold text-[var(--ink)]">{task.estimatedHours} Hours</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-[var(--r)]">
                <span className="text-[0.65rem] text-[#5a6e5c] block font-semibold">Current Status</span>
                <span className="font-bold text-[var(--gold)]">{task.status}</span>
              </div>
            </div>

            {task.relatedRegulation && (
              <div className="p-3 bg-amber-50 rounded-[var(--r)] border border-amber-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--gold)] shrink-0" />
                <span>
                  <strong>Related Regulation:</strong> {task.relatedRegulation}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-4 border-t border-[var(--border-dk)] space-y-2">
          <span className="text-[0.65rem] font-bold uppercase text-[#5a6e5c] block mb-2">
            Change Task Status
          </span>
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="secondary"
              className="text-xs"
              isLoading={isUpdating}
              onClick={() => onStatusChange(task.taskId, "IN_PROGRESS")}
              icon={<Play className="w-3.5 h-3.5" />}
            >
              Start
            </Button>
            <Button
              variant="primary"
              className="text-xs"
              isLoading={isUpdating}
              onClick={() => onStatusChange(task.taskId, "COMPLETED")}
              icon={<CheckCircle className="w-3.5 h-3.5" />}
            >
              Complete
            </Button>
            <Button
              variant="ghost"
              className="text-xs"
              isLoading={isUpdating}
              onClick={() => onStatusChange(task.taskId, "SKIPPED")}
              icon={<SkipForward className="w-3.5 h-3.5" />}
            >
              Skip
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
