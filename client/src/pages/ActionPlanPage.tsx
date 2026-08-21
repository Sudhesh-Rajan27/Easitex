import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  AlertOctagon,
  Clock,
  Filter,
  Bot,
  ArrowRight,
} from "lucide-react";
import { SectionHeader, SkeletonLoader } from "../components/ui/CommonUI";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Chip } from "../components/ui/Badge";
import { ActionProgressRing } from "../components/actionPlan/ActionProgressRing";
import { MilestoneSection } from "../components/actionPlan/MilestoneSection";
import { UpcomingTasksCard, AchievementBadges } from "../components/actionPlan/ActionWidgets";
import { useActionPlanStore } from "../context/useActionPlanStore";
import type { TaskStatus, TaskPriority, TaskCategory } from "../services/actionPlanService";

export const ActionPlanPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    data,
    fetchActionPlan,
    updateTaskStatus,
    isLoading,
    error,
  } = useActionPlanStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  useEffect(() => {
    fetchActionPlan();
  }, []);

  if (isLoading && !data) {
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <SectionHeader
          kicker="Implementation Roadmap"
          title="90-Day Action Plan"
          description="Loading your customized 30/60/90-day sustainability roadmap..."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonLoader variant="card" />
          <SkeletonLoader variant="card" />
          <SkeletonLoader variant="card" />
          <SkeletonLoader variant="card" />
        </div>
        <SkeletonLoader variant="table" />
      </div>
    );
  }

  const plan = data || {
    overallProgress: 35,
    completedTasks: 3,
    pendingTasks: 5,
    overdueTasks: 0,
    status: "IN_PROGRESS" as const,
    lastUpdated: new Date().toISOString(),
    milestones: [
      {
        milestoneId: "M1",
        title: "Phase 1: Immediate Gaps & Quick Wins",
        timeframe: "Days 1–30",
        tasks: [
          {
            taskId: "TASK-001",
            title: "Begin GOTS / OEKO-TEX Recertification Audit",
            description: "Submit updated chemical inventory for ZDHC level 3 compliance.",
            category: "Certification" as TaskCategory,
            priority: "HIGH" as TaskPriority,
            status: "COMPLETED" as TaskStatus,
            dueDay: 15,
            estimatedHours: 12,
            relatedRegulation: "ESPR",
          },
          {
            taskId: "TASK-002",
            title: "Procure Rooftop Solar PV & Clean Energy PPA",
            description: "Transition factory power grid share to 80%+ renewable energy.",
            category: "Energy" as TaskCategory,
            priority: "HIGH" as TaskPriority,
            status: "IN_PROGRESS" as TaskStatus,
            dueDay: 25,
            estimatedHours: 20,
            relatedRegulation: "CSRD",
          },
        ],
      },
      {
        milestoneId: "M2",
        title: "Phase 2: Governance & Supply Chain Integration",
        timeframe: "Days 31–60",
        tasks: [
          {
            taskId: "TASK-003",
            title: "Document Supplier Tier-1 GHG Carbon Emissions",
            description: "Gather Scope 1 & 2 GHG reports from primary spinning mills.",
            category: "Supplier" as TaskCategory,
            priority: "MEDIUM" as TaskPriority,
            status: "PENDING" as TaskStatus,
            dueDay: 45,
            estimatedHours: 16,
            relatedRegulation: "CSRD",
          },
        ],
      },
      {
        milestoneId: "M3",
        title: "Phase 3: Digital Product Passports & Market Readiness",
        timeframe: "Days 61–90",
        tasks: [
          {
            taskId: "TASK-004",
            title: "Deploy GTIN / QR Digital Product Passport Carriers",
            description: "Attach GTIN payload QR tags to exported garment batches.",
            category: "Traceability" as TaskCategory,
            priority: "MEDIUM" as TaskPriority,
            status: "PENDING" as TaskStatus,
            dueDay: 75,
            estimatedHours: 24,
            relatedRegulation: "DPP",
          },
        ],
      },
    ],
  };

  // Filter tasks in milestones
  const filteredMilestones = plan.milestones.map((m) => ({
    ...m,
    tasks: m.tasks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = priorityFilter === "ALL" || t.priority === priorityFilter;
      const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
      const matchesCategory = categoryFilter === "ALL" || t.category === categoryFilter;
      return matchesSearch && matchesPriority && matchesStatus && matchesCategory;
    }),
  }));

  const allFilteredTasks = filteredMilestones.flatMap((m) => m.tasks);
  const highPriorityCount = plan.milestones
    .flatMap((m) => m.tasks)
    .filter((t) => t.priority === "HIGH" && t.status !== "COMPLETED").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* PAGE HEADER */}
      <div className="border-b border-[var(--border-dk)] pb-6">
        <div>
          <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
            Execution Workspace
          </span>
          <h1 className="font-serif-display text-3xl text-[var(--ink)] mt-1">
            90-Day Action Plan
          </h1>
          <p className="text-xs text-[#5a6e5c] mt-1">
            Track your company's sustainability improvement roadmap and monitor compliance progress.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border-l-4 border-[var(--danger)] text-xs text-[#c0392b] rounded-r-md">
          {error}
        </div>
      )}

      {/* SECTION 1: OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
              Overall Progress
            </span>
            <h3 className="font-serif-display text-2xl text-[var(--ink)] mt-1">Roadmap</h3>
            <span className="text-[0.68rem] text-[var(--gold)] font-semibold block mt-1">
              90-Day Execution
            </span>
          </div>
          <ActionProgressRing progress={plan.overallProgress} />
        </Card>

        <Card className="p-6 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-emerald-700">
              Completed Tasks
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <span className="font-serif-display text-3xl font-bold text-emerald-600 block">
            {plan.completedTasks}
          </span>
          <p className="text-[0.68rem] text-[#5a6e5c]">Executed compliance actions</p>
        </Card>

        <Card className="p-6 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-amber-700">
              Pending Tasks
            </span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <span className="font-serif-display text-3xl font-bold text-amber-600 block">
            {plan.pendingTasks}
          </span>
          <p className="text-[0.68rem] text-[#5a6e5c]">Tasks in execution pipeline</p>
        </Card>

        <Card className="p-6 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-red-700">
              High Priority
            </span>
            <AlertOctagon className="w-5 h-5 text-red-600" />
          </div>
          <span className="font-serif-display text-3xl font-bold text-red-600 block">
            {highPriorityCount}
          </span>
          <p className="text-[0.68rem] text-[#5a6e5c]">Requires immediate focus</p>
        </Card>
      </div>

      {/* SECTION 4: TASK FILTERS & SEARCH */}
      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="w-full sm:w-64">
            <Input
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="w-36">
              <Select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                options={[
                  { label: "All Priorities", value: "ALL" },
                  { label: "High Priority", value: "HIGH" },
                  { label: "Medium Priority", value: "MEDIUM" },
                  { label: "Low Priority", value: "LOW" },
                ]}
              />
            </div>
            <div className="w-36">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { label: "All Statuses", value: "ALL" },
                  { label: "Pending", value: "PENDING" },
                  { label: "In Progress", value: "IN_PROGRESS" },
                  { label: "Completed", value: "COMPLETED" },
                  { label: "Skipped", value: "SKIPPED" },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-dk)]">
          <span className="text-xs font-bold text-[#5a6e5c] uppercase tracking-wider flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5 text-[var(--gold)]" /> Category:
          </span>
          {["ALL", "Certification", "Energy", "Water", "Waste", "Supplier", "Traceability"].map(
            (cat) => (
              <Chip
                key={cat}
                label={cat}
                active={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
              />
            )
          )}
        </div>
      </div>

      {/* SECTION 2 & 3: ROADMAP TIMELINE & MILESTONES */}
      <div className="space-y-6">
        {filteredMilestones.map((m) => (
          <MilestoneSection
            key={m.milestoneId}
            milestone={m}
            onStatusChange={updateTaskStatus}
          />
        ))}
      </div>

      {/* SECTION 5, 6 & 7: WIDGETS & ACHIEVEMENTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <UpcomingTasksCard tasks={allFilteredTasks} />
        <AchievementBadges progress={plan.overallProgress} completedCount={plan.completedTasks} />
      </div>

      {/* SECTION 8: AI ASSISTANT QUICK ACTION BANNER */}
      <div className="p-8 bg-gradient-to-r from-[var(--ink)] via-[#192b1b] to-[var(--ink)] text-[var(--parchment)] rounded-[var(--r-lg)] border border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-[var(--gold)]/20 border border-[var(--gold)]/40 text-[var(--gold-lt)] flex items-center justify-center shrink-0 shadow-md">
            <Bot className="w-7 h-7 text-[var(--gold)]" />
          </div>
          <div>
            <span className="text-[0.65rem] font-bold tracking-widest uppercase text-[var(--gold)] block mb-0.5 font-sans-ui">
              AI Task Guidance
            </span>
            <h3 className="font-serif-display text-xl text-[var(--parchment)] font-bold">
              Need help completing these tasks?
            </h3>
            <p className="text-xs text-[var(--sage-lt)] mt-1 max-w-xl leading-relaxed font-sans-ui">
              Ask the AI Assistant for step-by-step guidance on tasks like <em className="text-[var(--gold-lt)] font-medium">"How do I complete GOTS recertification?"</em> or <em className="text-[var(--gold-lt)] font-medium">"Explain Scope 3 supplier carbon disclosures."</em>
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          className="shrink-0 text-xs font-bold !bg-[var(--gold)] !text-[var(--ink)] hover:!bg-[var(--gold-lt)] shadow-md cursor-pointer z-10 whitespace-nowrap"
          onClick={() => navigate("/ai-assistant")}
          icon={<ArrowRight className="w-4 h-4" />}
        >
          Ask AI Assistant
        </Button>
      </div>
    </div>
  );
};
