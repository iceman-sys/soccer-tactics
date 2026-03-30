import React, { useState } from 'react';
import { useTactical, Formation } from '@/contexts/TacticalContext';
import { RotateCcw, ChevronUp, ChevronDown, Save } from 'lucide-react';

const formations: Formation[] = ['4-4-2', '4-3-3', '3-5-2', '4-2-3-1'];

const MobileControls: React.FC = () => {
  const {
    formation,
    applyFormation,
    resetPositions,
    selectedPlayerId,
    players,
    togglePlayerFocus,
    savedSetups,
    activeSetupId,
    saveCurrentSetup,
  } = useTactical();
  const [expanded, setExpanded] = useState(false);
  const [quickSaved, setQuickSaved] = useState(false);

  const selectedPlayer = players.find(p => p.id === selectedPlayerId);
  const activeSetup = savedSetups.find(s => s.id === activeSetupId);

  const handleQuickSave = () => {
    const name = `Quick Save ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    saveCurrentSetup(name, '');
    setQuickSaved(true);
    setTimeout(() => setQuickSaved(false), 1500);
  };

  return (
    <div className="md:hidden bg-slate-900/95 backdrop-blur-xl border-t border-white/10">
      {/* Active setup indicator */}
      {activeSetup && (
        <div className="flex items-center gap-1.5 px-3 pt-2 pb-0.5">
          <Save size={10} className="text-violet-400" />
          <span className="text-violet-300 text-[10px] font-semibold truncate">
            {activeSetup.name}
          </span>
        </div>
      )}

      {/* Quick formation bar */}
      <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto">
        {formations.map(f => (
          <button
            key={f}
            onClick={() => applyFormation(f)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              formation === f
                ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                : 'bg-white/5 text-white/50 border border-white/10'
            }`}
          >
            {f}
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={handleQuickSave}
          className={`shrink-0 p-1.5 rounded-lg border transition-all ${
            quickSaved
              ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
              : 'bg-white/5 border-white/10 text-white/50 hover:text-white'
          }`}
          title="Quick save"
        >
          <Save size={14} />
        </button>
        <button
          onClick={resetPositions}
          className="shrink-0 p-1.5 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:text-white"
        >
          <RotateCcw size={14} />
        </button>
        <button
          onClick={() => setExpanded(!expanded)}
          className="shrink-0 p-1.5 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:text-white"
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      </div>

      {/* Expanded player info */}
      {expanded && selectedPlayer && (
        <div className="px-3 pb-3 flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
              selectedPlayer.team === 'home'
                ? 'bg-gradient-to-br from-red-500 to-red-700'
                : 'bg-gradient-to-br from-blue-500 to-blue-700'
            }`}
          >
            {selectedPlayer.number}
          </div>
          <div className="flex-1">
            <div className="text-white text-xs font-semibold">
              #{selectedPlayer.number} · {selectedPlayer.role}
            </div>
            <div className="text-white/40 text-[10px]">
              ({(selectedPlayer.x / 10).toFixed(1)}, {(selectedPlayer.y / 10).toFixed(1)}) yds
            </div>
          </div>
          <button
            onClick={() => togglePlayerFocus(selectedPlayer.id)}
            className={`px-3 py-1 rounded text-xs font-medium ${
              selectedPlayer.isFocused
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-white/5 text-white/50'
            }`}
          >
            {selectedPlayer.isFocused ? 'Focused' : 'Focus'}
          </button>
        </div>
      )}
    </div>
  );
};

export default MobileControls;
