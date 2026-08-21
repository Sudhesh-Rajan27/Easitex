import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  Settings,
  LogOut,
} from "lucide-react";
import { Breadcrumb } from "./Breadcrumb";
import { Avatar } from "../ui/Avatar";
import { useAuthStore } from "../../context/useAuthStore";

interface TopNavigationProps {
  onOpenMobileSidebar: () => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({ onOpenMobileSidebar }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-[var(--border-dk)] px-4 sm:px-6 flex items-center justify-between shadow-xs">
      {/* Left: Mobile Drawer Trigger + Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 text-[#5a6e5c] hover:text-[var(--ink)] focus:outline-none"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Breadcrumb />
      </div>

      {/* Right: Avatar */}
      <div className="flex items-center gap-3 sm:gap-4">

        {/* User Profile Avatar & Menu Dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 focus:outline-none"
          >
            <Avatar name={user?.fullName || "User"} image={user?.profileImage} role={user?.role} size="sm" />
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-semibold text-[var(--ink)] leading-tight">{user?.fullName}</span>
              <span className="text-[0.65rem] text-[var(--sage)] uppercase tracking-wider font-bold">
                {user?.role}
              </span>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] shadow-xl z-50 py-1 divide-y divide-[var(--border-dk)] animate-in fade-in duration-150">
              <div className="px-4 py-2">
                <p className="text-xs font-semibold text-[var(--ink)] truncate">{user?.fullName}</p>
                <p className="text-[0.68rem] text-[#5a6e5c] truncate">{user?.email}</p>
              </div>
              <div className="py-1">
                <Link
                  to="/profile"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 px-4 py-2 text-xs text-[var(--ink)] hover:bg-[var(--cream)] transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Settings</span>
                </Link>
              </div>
              <div className="py-1">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
