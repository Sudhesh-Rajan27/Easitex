import React from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../context/useAuthStore";
import { BookOpen, FileEdit, UserCheck } from "lucide-react";

export const KnowledgeHubHeader: React.FC = () => {
  const { user } = useAuthStore();
  
  return (
    <div className="bg-[var(--ink)] text-[var(--parchment)] p-8 md:p-12 rounded-[var(--r-lg)] relative overflow-hidden mb-8 border border-[var(--border)] flex flex-col md:flex-row md:items-center justify-between gap-6">
      {/* Background growth rings design accent */}
      <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-12 translate-y-12">
        <svg width="400" height="400" viewBox="0 0 100 100" fill="none" stroke="currentColor">
          <circle cx="50" cy="50" r="10" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="20" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="30" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="40" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="50" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="max-w-2xl relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-[rgba(201,168,76,0.15)] flex items-center justify-center text-[var(--gold)]">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold tracking-wider uppercase text-[var(--gold)]">
            EasiTex Academy
          </span>
        </div>
        <h1 className="font-serif-display text-3xl md:text-4xl lg:text-5xl text-[var(--cream)] leading-tight mb-4">
          Knowledge Hub
        </h1>
        <p className="text-sm md:text-base text-[#a8c4ab] leading-relaxed">
          Explore practical knowledge, guidance and resources to understand sustainability, textile compliance and responsible business practices.
        </p>
      </div>

      <div className="relative z-10 shrink-0 flex flex-col sm:flex-row gap-3">
        {user?.canContribute ? (
          <>
            <Link to="/insights/my-submissions">
              <button className="px-4 py-2.5 bg-transparent border border-[#a8c4ab] text-white hover:text-[var(--cream)] hover:border-white rounded font-sans-ui text-xs font-semibold transition-all cursor-pointer">
                My Contributions
              </button>
            </Link>
            <Link to="/insights/contribute">
              <button className="px-4 py-2.5 bg-[var(--gold)] text-[var(--ink)] hover:bg-[#ebd59b] rounded font-sans-ui text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5">
                <FileEdit className="w-3.5 h-3.5" />
                <span>Create an Insight</span>
              </button>
            </Link>
          </>
        ) : (
          <Link to="/contributor/request">
            <button className="px-4 py-2.5 bg-[var(--gold)] text-[var(--ink)] hover:bg-[#ebd59b] rounded font-sans-ui text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Become a Contributor</span>
            </button>
          </Link>
        )}
      </div>
    </div>
  );
};
