import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopNavigation } from "./TopNavigation";
import { useAuthStore } from "../../context/useAuthStore";

export const AppShell: React.FC = () => {
  const { user } = useAuthStore();
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const role = user?.role || "NORMAL";
  const isAiPage = location.pathname.includes("/ai-assistant");

  return (
    <div className="min-h-screen bg-[var(--cream)] flex flex-col font-sans-ui">
      {/* Sidebar */}
      <Sidebar
        role={role}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isSidebarCollapsed ? "md:ml-16" : "md:ml-60"
        }`}
      >
        {/* Fixed Topbar */}
        <TopNavigation onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)} />

        {/* Page Body */}
        <main
          className={`flex-1 max-w-7xl w-full mx-auto ${
            isAiPage
              ? "h-[calc(100vh-3.5rem)] overflow-hidden p-2 sm:p-3"
              : "p-4 sm:p-6 lg:p-8"
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};
