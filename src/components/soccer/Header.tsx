import React from 'react';
import { useTactical } from '@/contexts/TacticalContext';
import { Crosshair, Menu, X, Save } from 'lucide-react';

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ sidebarOpen, onToggleSidebar }) => {
  const { formation, phase, players, savedSetups, activeSetupId } = useTactical();
  const focusedCount = players.filter(p => p.isFocused).length;
  const activeSetup = savedSetups.find(s => s.id === activeSetupId);

  return (
    <header className="h-14 bg-slate-900/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 md:px-6 shrink-0 z-30">
      {/* Left: Logo & Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
              <path d="M2 12h20" />
            </svg>
          </div>
          <div>
            <h1 className="text-white font-bold text-base tracking-tight leading-none">
              TacticBoard
            </h1>
            <p className="text-white/30 text-[10px] font-medium tracking-wider uppercase">
              Soccer Coaching Tool
            </p>
          </div>
        </div>
      </div>

      {/* Center: Status pills */}
      <div className="hidden md:flex items-center gap-2">
        {/* Active setup name */}
        {activeSetup && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/15 border border-violet-500/20">
            <Save size={11} className="text-violet-400" />
            <span className="text-violet-300 text-xs font-semibold truncate max-w-[140px]">
              {activeSetup.name}
            </span>
          </div>
        )}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/20">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-emerald-300 text-xs font-semibold">{formation}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/15 border border-blue-500/20">
          <span className="text-blue-300 text-xs font-semibold capitalize">{phase}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
          <span className="text-white/50 text-xs font-medium">22 Players</span>
        </div>
        {focusedCount > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/20">
            <Crosshair size={12} className="text-amber-400" />
            <span className="text-amber-300 text-xs font-semibold">{focusedCount} Focused</span>
          </div>
        )}
      </div>

      {/* Right: Sidebar toggle */}
      <button
        onClick={onToggleSidebar}
        className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-white"
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  );
};

export default Header;
