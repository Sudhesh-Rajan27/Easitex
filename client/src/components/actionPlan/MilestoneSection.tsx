import React, { useState } from "react";
import { ChevronDown, ChevronUp, Calendar } from "lucide-react";
import { TaskCard } from "./TaskCard";
import type { MilestoneItem, TaskStatus } from "../../services/actionPlanService";

interface MilestoneProps {
  milestone: MilestoneItem;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export const MilestoneSection: React.FC<MilestoneProps> = ({
  milestone,
  onStatusChange,
}) => {
  const [expanded, setExpanded] = useState(true);

  const completedCount = milestone.tasks.filter((t) => t.status === "COMPLETED").length;
  const totalCount = milestone.tasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 shadow-xs space-y-4">
      <div
        onClick={() => setExpanded(!expanded)}
        className="flex items-start justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-[var(--gold)] rounded-xl shrink-0 font-bold text-xs">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-[var(--ink)] text-white text-[0.65rem] font-bold rounded-md uppercase">
                {milestone.timeframe}
              </span>
              <span className="text-xs text-[#5a6e5c] font-medium">
                {completedCount} of {totalCount} Tasks Completed
              </span>
            </div>
            <h3 className="font-serif-display text-lg text-[var(--ink)] mt-1">{milestone.title}</h3>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <span className="font-serif-display text-xl font-bold text-[var(--ink)]">
              {progressPct}%
            </span>
            <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-[var(--gold)] transition-all duration-300 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
          <button className="p-1 text-gray-400 hover:text-[var(--ink)]">
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="pt-4 border-t border-[var(--border-dk)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in duration-200">
          {milestone.tasks.map((task) => (
            <TaskCard
              key={task.taskId}
              task={task}
              onStatusChange={onStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
};
