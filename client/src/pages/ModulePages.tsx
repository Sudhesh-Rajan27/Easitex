import React from "react";
import { SectionHeader } from "../components/ui/CommonUI";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Terminal } from "lucide-react";

export { KnowledgeHubPage } from "./KnowledgeHubPage";


export { RegulationCenterPage } from "./RegulationCenterPage";

export { CommunityForumPage } from "./CommunityForumPage";
export { AIAssistantPage } from "./AIAssistantPage";
export { LandingPage } from "./LandingPage";

// Contributor & Moderation modules
export { ContributorRequestPage } from "./ContributorRequestPage";
export { ContributorDashboardPage } from "./ContributorDashboardPage";
export { InsightSubmissionForm } from "./InsightSubmissionForm";
export { AdminContributorRequestsPage } from "./AdminContributorRequestsPage";
export { AdminInsightModerationPage } from "./AdminInsightModerationPage";
export { AdminModerationDashboardPage } from "./AdminModerationDashboardPage";


// Admin Management Modules
export { ManageArticlesPage } from "./ManageArticlesPage";
export { ManageRegulationsPage } from "./ManageRegulationsPage";
export { ManageUsersPage } from "./ManageUsersPage";

export const AILogsPage: React.FC = () => (
  <div className="space-y-6 animate-in fade-in duration-200">
    <SectionHeader kicker="Admin Module Shell" title="AI Assistant Logs" description="Admin panel for monitoring multi-agent RAG queries and fallback latency." />
    <Card className="p-8 text-center border-dashed">
      <Terminal className="w-12 h-12 text-[var(--ink)] mx-auto mb-3" />
      <h3 className="font-serif-display text-xl text-[var(--ink)] mb-2">AI System Logs Admin Panel</h3>
      <Badge variant="neutral">Admin Role Required</Badge>
    </Card>
  </div>
);
