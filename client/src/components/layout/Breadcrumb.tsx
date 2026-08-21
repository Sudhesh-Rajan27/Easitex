import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

const pathMap: Record<string, string> = {
  dashboard: "EasiTex Insights",
  "compliance-assessment": "Compliance Assessment",
  "compliance-dashboard": "Compliance Dashboard",
  "action-plan": "90-Day Action Plan",
  "lca-calculator": "LCA Calculator",
  dpp: "Digital Product Passport",
  "knowledge-hub": "EasiTex Insights",
  knowledge: "EasiTex Insights",
  regulations: "Regulation Center",
  community: "Community Forum",
  "ai-assistant": "AI Assistant",
  profile: "Profile",
  "manage-articles": "Manage Articles",
  "manage-regulations": "Manage Regulations",
  "manage-users": "Manage Users",
  "ai-logs": "AI Logs",
};

export const Breadcrumb: React.FC = () => {
  const location = useLocation();
  const rawSegments = location.pathname.split("/").filter(Boolean);

  // Filter out redundant segment aliases to prevent duplicate breadcrumbs
  const filteredSegments = rawSegments.filter(s => s !== "knowledge-hub" && s !== "knowledge" && s !== "dashboard");

  if (filteredSegments.length === 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-[#5a6e5c]">
        <Home className="w-3.5 h-3.5" />
        <span className="font-semibold text-[var(--ink)]">EasiTex Insights</span>
      </div>
    );
  }

  return (
    <nav className="flex items-center gap-1.5 text-xs text-[#5a6e5c]">
      <Link to="/dashboard" className="hover:text-[var(--ink)] flex items-center gap-1 transition-colors">
        <Home className="w-3.5 h-3.5" />
        <span>EasiTex Insights</span>
      </Link>
      {filteredSegments.map((seg, idx) => {
        const isLast = idx === filteredSegments.length - 1;
        const displayName = pathMap[seg] || seg.replace(/-/g, " ");
        const originalIdx = rawSegments.indexOf(seg);
        const path = `/${rawSegments.slice(0, originalIdx >= 0 ? originalIdx + 1 : idx + 1).join("/")}`;

        return (
          <React.Fragment key={path}>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--sage)] shrink-0" />
            {isLast ? (
              <span className="font-semibold text-[var(--ink)] capitalize truncate max-w-[180px] sm:max-w-md">
                {displayName}
              </span>
            ) : (
              <Link to={path} className="hover:text-[var(--ink)] capitalize transition-colors">
                {displayName}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
