import React from "react";
import { Plus, ShieldAlert } from "lucide-react";
import { Button } from "../ui/Button";
import { useAuthStore } from "../../context/useAuthStore";
import { useForumStore } from "../../context/useForumStore";

export const ForumHeader: React.FC = () => {
  const { user } = useAuthStore();
  const { setActiveTab, activeTab } = useForumStore();

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-dk)]">
      <div>
        <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)] block mb-1">
          EasiTex Community
        </span>
        <h1 className="font-serif-display text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
          Community Forum
        </h1>
        <p className="text-sm text-[#5a6e5c] mt-1 max-w-2xl leading-relaxed">
          Connect with the EasiTex community to discuss sustainability, compliance, regulations, and responsible textile practices.
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isAdmin && (
          <Button
            variant={activeTab === "admin" ? "primary" : "secondary"}
            onClick={() => setActiveTab(activeTab === "admin" ? "feed" : "admin")}
            className="text-xs !py-2.5 shadow-xs"
            icon={<ShieldAlert className="w-4 h-4 text-rose-600" />}
          >
            Moderation Panel
          </Button>
        )}

        <Button
          variant="primary"
          onClick={() => setActiveTab("create")}
          className="text-xs !py-2.5 shadow-xs"
          icon={<Plus className="w-4 h-4" />}
        >
          Create Discussion
        </Button>
      </div>
    </div>
  );
};
