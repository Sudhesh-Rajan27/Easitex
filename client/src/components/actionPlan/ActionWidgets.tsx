import React from "react";
import { Clock, Award, Flame } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { ActionPlanTask } from "../../services/actionPlanService";

interface UpcomingProps {
  tasks: ActionPlanTask[];
}

export const UpcomingTasksCard: React.FC<UpcomingProps> = ({ tasks }) => (
  <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 shadow-xs space-y-3">
    <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-3">
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-[var(--gold)]" />
        <h4 className="font-serif-display text-sm font-semibold text-[var(--ink)]">
          Tasks Focus Areas
        </h4>
      </div>
      <Badge variant="warning">{tasks.length} Upcoming</Badge>
    </div>

    <div className="space-y-2">
      {tasks.slice(0, 3).map((t) => (
        <div
          key={t.taskId}
          className="p-2.5 bg-[var(--cream)] rounded-[var(--r)] flex items-center justify-between text-xs"
        >
          <div className="space-y-0.5">
            <span className="font-semibold text-[var(--ink)] block">{t.title}</span>
            <span className="text-[0.65rem] text-[#5a6e5c]">
              Category: {t.category}
            </span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const AchievementBadges: React.FC<{ progress: number; completedCount: number }> = ({
  progress,
  completedCount,
}) => (
  <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 shadow-xs space-y-3">
    <div className="flex items-center gap-2 border-b border-[var(--border-dk)] pb-3">
      <Award className="w-4 h-4 text-[var(--gold)]" />
      <h4 className="font-serif-display text-sm font-semibold text-[var(--ink)]">
        Milestone Achievements
      </h4>
    </div>

    <div className="grid grid-cols-2 gap-3 text-xs">
      <div className="p-3 bg-amber-50 rounded-[var(--r)] border border-amber-200 flex items-center gap-2">
        <Flame className="w-4 h-4 text-[var(--gold)] shrink-0" />
        <div>
          <span className="font-bold text-amber-900 block">{completedCount} Tasks Done</span>
          <span className="text-[0.65rem] text-amber-700">Executed Roadmap</span>
        </div>
      </div>

      <div className="p-3 bg-emerald-50 rounded-[var(--r)] border border-emerald-200 flex items-center gap-2">
        <Award className="w-4 h-4 text-emerald-600 shrink-0" />
        <div>
          <span className="font-bold text-emerald-900 block">{progress}% Complete</span>
          <span className="text-[0.65rem] text-emerald-700">Roadmap Progress</span>
        </div>
      </div>
    </div>
  </div>
);
