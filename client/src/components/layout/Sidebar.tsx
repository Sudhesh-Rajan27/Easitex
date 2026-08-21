import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Scale,
  MessageSquare,
  Bot,
  User as UserIcon,
  FileCheck,
  BarChart3,
  CalendarCheck,
  Calculator,
  QrCode,
  FileEdit,
  ShieldCheck,
  Users,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Leaf,
} from "lucide-react";
import type { UserRole } from "../../types/auth";
import { useAuthStore } from "../../context/useAuthStore";

interface SidebarProps {
  role: UserRole;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navByRole: Record<UserRole, NavItem[]> = {
    NORMAL: [
      { label: "EasiTex Insights", path: "/dashboard", icon: <BookOpen className="w-5 h-5" /> },
      { label: "Regulation Center", path: "/regulations", icon: <Scale className="w-5 h-5" /> },
      { label: "Community Forum", path: "/community", icon: <MessageSquare className="w-5 h-5" /> },
      { label: "AI Assistant", path: "/ai-assistant", icon: <Bot className="w-5 h-5" /> },
      { label: "Profile", path: "/profile", icon: <UserIcon className="w-5 h-5" /> },
    ],
    COMPANY: [
      { label: "EasiTex Insights", path: "/dashboard", icon: <BookOpen className="w-5 h-5" /> },
      { label: "Compliance Assessment", path: "/compliance-assessment", icon: <FileCheck className="w-5 h-5" /> },
      { label: "Compliance Dashboard", path: "/compliance-dashboard", icon: <BarChart3 className="w-5 h-5" /> },
      { label: "90-Day Action Plan", path: "/action-plan", icon: <CalendarCheck className="w-5 h-5" /> },
      { label: "LCA Calculator", path: "/lca-calculator", icon: <Calculator className="w-5 h-5" /> },
      { label: "Digital Product Passport", path: "/dpp", icon: <QrCode className="w-5 h-5" /> },
      { label: "Regulation Center", path: "/regulations", icon: <Scale className="w-5 h-5" /> },
      { label: "Community Forum", path: "/community", icon: <MessageSquare className="w-5 h-5" /> },
      { label: "AI Assistant", path: "/ai-assistant", icon: <Bot className="w-5 h-5" /> },
      { label: "Profile", path: "/profile", icon: <UserIcon className="w-5 h-5" /> },
    ],
    ADMIN: [
      { label: "EasiTex Insights", path: "/dashboard", icon: <BookOpen className="w-5 h-5" /> },
      { label: "Manage Articles", path: "/manage-articles", icon: <FileEdit className="w-5 h-5" /> },
      { label: "Manage Regulations", path: "/manage-regulations", icon: <ShieldCheck className="w-5 h-5" /> },
      { label: "Manage Contributors", path: "/admin/contributors", icon: <Users className="w-5 h-5" /> },
      { label: "Insight Moderation", path: "/admin/insights", icon: <FileEdit className="w-5 h-5" /> },
      { label: "Manage Users", path: "/manage-users", icon: <Users className="w-5 h-5" /> },
      { label: "Regulation Center", path: "/regulations", icon: <Scale className="w-5 h-5" /> },
      { label: "Community Forum", path: "/community", icon: <MessageSquare className="w-5 h-5" /> },
      { label: "AI Assistant", path: "/ai-assistant", icon: <Bot className="w-5 h-5" /> },
      { label: "Profile", path: "/profile", icon: <UserIcon className="w-5 h-5" /> },
    ],
  };

  const navItems = [...(navByRole[role] || navByRole.NORMAL)];

  const isApprovedContributor = Boolean(
    user?.canContribute && user?.role !== "ADMIN"
  );

  // If user is a regular approved contributor, insert 'My Contributions' in sidebar
  if (isApprovedContributor && !navItems.some((item) => item.path === "/insights/my-submissions")) {
    const insertIdx = navItems.findIndex((item) => item.path === "/dashboard") + 1;
    navItems.splice(insertIdx > 0 ? insertIdx : 1, 0, {
      label: "My Contributions",
      path: "/insights/my-submissions",
      icon: <FileEdit className="w-5 h-5" />,
    });
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[var(--ink)] text-[var(--parchment)] transition-all duration-300">
      {/* Header Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-lg bg-[var(--gold)] flex items-center justify-center text-[var(--ink)] font-bold shrink-0 shadow-xs">
            <Leaf className="w-5 h-5 fill-current" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-serif-display text-lg tracking-tight text-white leading-tight">EasiTex</span>
            </div>
          )}
        </div>
        <button
          onClick={onToggleCollapse}
          className="hidden md:flex p-1.5 text-[var(--mute)] hover:text-white rounded-md hover:bg-[var(--ink-mid)] transition-colors focus:outline-none"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-2 py-4 overflow-y-auto space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[var(--r)] text-sm font-medium transition-all duration-150 group relative ${
                isActive
                  ? "bg-[rgba(122,158,126,0.18)] text-[var(--gold)] border-l-3 border-[var(--gold)] font-semibold"
                  : "text-[var(--mute)] hover:bg-[var(--ink-mid)] hover:text-white"
              }`
            }
          >
            <span className="shrink-0">{item.icon}</span>
            {!isCollapsed && <span className="truncate">{item.label}</span>}
            {isCollapsed && (
              <div className="absolute left-full ml-2 px-2.5 py-1 bg-[var(--ink-mid)] text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                {item.label}
              </div>
            )}
          </NavLink>
        ))}
      </div>

      {/* Logout Footer */}
      <div className="p-3 border-t border-[var(--border)]">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-[var(--r)] text-sm font-medium text-red-400 hover:bg-red-900/30 transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden md:block fixed top-0 left-0 bottom-0 z-40 transition-all duration-300 ${
          isCollapsed ? "w-16" : "w-60"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
