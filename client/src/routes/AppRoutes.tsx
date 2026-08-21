import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "../context/useAuthStore";
import { AppShell } from "../components/layout/AppShell";
import { Spinner } from "../components/ui/CommonUI";

// Auth Pages
import { LoginPage } from "../pages/auth/LoginPage";
import { RegisterPage } from "../pages/auth/RegisterPage";
import { ForgotPasswordPage } from "../pages/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "../pages/auth/ResetPasswordPage";
import { EmailVerificationPage } from "../pages/auth/EmailVerificationPage";

// Main Pages
import { DashboardPage } from "../pages/DashboardPage";
import { ProfilePage } from "../pages/ProfilePage";
import { ComplianceAssessmentPage } from "../pages/ComplianceAssessmentPage";
import { ComplianceDashboardPage } from "../pages/ComplianceDashboardPage";
import { ActionPlanPage } from "../pages/ActionPlanPage";
import { LCACalculatorPage } from "../pages/LCACalculatorPage";
import { DPPPage } from "../pages/DPPPage";
import { PublicPassportPage } from "../pages/PublicPassportPage";
import { PublicLegalPage } from "../pages/PublicLegalPage";
import {
  KnowledgeHubPage,
  RegulationCenterPage,
  CommunityForumPage,
  AIAssistantPage,
  ContributorRequestPage,
  ContributorDashboardPage,
  InsightSubmissionForm,
  AdminContributorRequestsPage,
  AdminInsightModerationPage,
  AdminModerationDashboardPage,
  ManageArticlesPage,
  ManageRegulationsPage,
  ManageUsersPage,
  AILogsPage,
  LandingPage,
} from "../pages/ModulePages";

import { AboutPage } from "../pages/public/AboutPage";
import { ServicesPage } from "../pages/public/ServicesPage";
import { TutorialsPage } from "../pages/public/TutorialsPage";
import { FaqPage } from "../pages/public/FaqPage";
import { NewsPage } from "../pages/public/NewsPage";
import { ContactPage } from "../pages/public/ContactPage";

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--cream)]">
        <Spinner size={36} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<EmailVerificationPage />} />

      {/* Public Passport – No Auth Required */}
      <Route path="/public/passport/:passportNumber" element={<PublicPassportPage />} />

      {/* Public Landing Page & Marketing Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/services/:category" element={<ServicesPage />} />
      <Route path="/insights" element={<LandingPage />} />
      <Route path="/tutorials" element={<TutorialsPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/news" element={<NewsPage />} />
      <Route path="/press" element={<NewsPage />} />
      <Route path="/press/:id" element={<NewsPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy" element={<PublicLegalPage type="privacy" />} />
      <Route path="/terms" element={<PublicLegalPage type="terms" />} />

      {/* Protected Application Shell Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="knowledge-hub" element={<Navigate to="/dashboard" replace />} />
        <Route path="insights" element={<Navigate to="/dashboard" replace />} />
        <Route path="knowledge-hub/articles/:slug" element={<KnowledgeHubPage />} />
        <Route path="insights/articles/:slug" element={<KnowledgeHubPage />} />
        <Route path="knowledge" element={<Navigate to="/dashboard" replace />} />
        <Route path="compliance-assessment" element={<ComplianceAssessmentPage />} />
        <Route path="compliance-dashboard" element={<ComplianceDashboardPage />} />
        <Route path="action-plan" element={<ActionPlanPage />} />
        <Route path="lca-calculator" element={<LCACalculatorPage />} />
        <Route path="dpp" element={<DPPPage />} />
        <Route path="regulations" element={<RegulationCenterPage />} />
        <Route path="regulations/:regulationCode" element={<RegulationCenterPage />} />
        <Route path="community" element={<CommunityForumPage />} />
        <Route path="ai-assistant" element={<AIAssistantPage />} />
        <Route path="profile" element={<ProfilePage />} />

        {/* Contributor Onboarding & submissions */}
        <Route path="contributor/request" element={<ContributorRequestPage />} />
        <Route path="contributor/apply" element={<ContributorRequestPage />} />
        <Route path="insights/my-submissions" element={<ContributorDashboardPage />} />
        <Route path="my-contributions" element={<ContributorDashboardPage />} />
        <Route path="insights/contribute" element={<InsightSubmissionForm />} />
        <Route path="insights/create" element={<InsightSubmissionForm />} />
        <Route path="insights/contribute/:id" element={<InsightSubmissionForm />} />
        <Route path="community/create" element={<CommunityForumPage />} />

        {/* Admin Routes */}
        <Route path="admin/moderation" element={<AdminModerationDashboardPage />} />
        <Route path="admin/moderation/logs" element={<AdminModerationDashboardPage />} />
        <Route path="manage-articles" element={<ManageArticlesPage />} />
        <Route path="manage-regulations" element={<ManageRegulationsPage />} />
        <Route path="admin/contributors" element={<AdminContributorRequestsPage />} />
        <Route path="admin/insights" element={<AdminInsightModerationPage />} />
        <Route path="manage-users" element={<ManageUsersPage />} />
        <Route path="ai-logs" element={<AILogsPage />} />

      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
