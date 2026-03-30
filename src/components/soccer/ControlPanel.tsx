import React, { useState } from 'react';
import { useTactical, Formation, Phase, FieldArea } from '@/contexts/TacticalContext';
import SaveLoadPanel from './SaveLoadPanel';
import {
  RotateCcw,
  Eye,
  Hash,
  Tag,
  ChevronDown,
  ChevronUp,
  Users,
  Target,
  MapPin,
  Crosshair,
  Zap,
  Shield,
  ArrowRightLeft,
  Flag,
  Save,
} from 'lucide-react';

const formations: { value: Formation; label: string; desc: string }[] = [
  { value: '4-4-2', label: '4-4-2', desc: 'Classic balanced' },
  { value: '4-3-3', label: '4-3-3', desc: 'Attacking width' },
  { value: '3-5-2', label: '3-5-2', desc: 'Midfield control' },
  { value: '4-2-3-1', label: '4-2-3-1', desc: 'Modern attacking' },
];

const phases: { value: Phase; label: string; icon: React.ReactNode }[] = [
  { value: 'attack', label: 'Attack', icon: <Zap size={14} /> },
  { value: 'defense', label: 'Defense', icon: <Shield size={14} /> },
  { value: 'transition', label: 'Transition', icon: <ArrowRightLeft size={14} /> },
  { value: 'set-piece', label: 'Set Piece', icon: <Flag size={14} /> },
];

const areas: { value: FieldArea; label: string }[] = [
  { value: 'full', label: 'Full Field' },
  { value: 'defensive-third', label: 'Defensive Third' },
  { value: 'middle-third', label: 'Middle Third' },
  { value: 'attacking-third', label: 'Attacking Third' },
];

const ControlPanel: React.FC = () => {
  const {
    formation,
    applyFormation,
    phase,
    setPhase,
    fieldArea,
    setFieldArea,
    resetPositions,
    showNumbers,
    setShowNumbers,
    showRoles,
    setShowRoles,
    players,
    selectedPlayerId,
    setSelectedPlayerId,
    togglePlayerFocus,
    savedSetups,
  } = useTactical();

  const [expandedSection, setExpandedSection] = useState<string | null>('formation');

  const toggleSection = (section: string) => {
    setExpandedSection(prev => (prev === section ? null : section));
  };

  const selectedPlayer = players.find(p => p.id === selectedPlayerId);

  const SectionHeader: React.FC<{
    title: string;
    section: string;
    icon: React.ReactNode;
    badge?: number;
  }> = ({ title, section, icon, badge }) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors rounded-lg"
    >
      <div className="flex items-center gap-2 text-white/90 font-semibold text-sm">
        {icon}
        {title}
        {badge !== undefined && badge > 0 && (
          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/20">
            {badge}
          </span>
        )}
      </div>
      {expandedSection === section ? (
        <ChevronUp size={16} className="text-white/50" />
      ) : (
        <ChevronDown size={16} className="text-white/50" />
      )}
    </button>
  );

  return (
    <div className="h-full flex flex-col bg-slate-900/95 backdrop-blur-xl border-l border-white/10">
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-white/10">
        <h2 className="text-white font-bold text-lg tracking-tight">Controls</h2>
        <p className="text-white/40 text-xs mt-0.5">Adjust tactics & formations</p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {/* ── Save / Load Section ── */}
        <div className="border-b border-white/5">
          <SectionHeader
            title="Save & Load"
            section="saveload"
            icon={<Save size={16} />}
            badge={savedSetups.length}
          />
          {expandedSection === 'saveload' && (
            <div className="px-4 pb-4">
              <SaveLoadPanel />
            </div>
          )}
        </div>

        {/* Formation Section */}
        <div className="border-b border-white/5">
          <SectionHeader title="Formation" section="formation" icon={<Users size={16} />} />
          {expandedSection === 'formation' && (
            <div className="px-4 pb-4 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {formations.map(f => (
                  <button
                    key={f.value}
                    onClick={() => applyFormation(f.value)}
                    className={`relative px-3 py-2.5 rounded-lg text-left transition-all duration-200 border ${
                      formation === f.value
                        ? 'bg-emerald-600/30 border-emerald-500/50 text-emerald-300 shadow-lg shadow-emerald-500/10'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="font-bold text-sm">{f.label}</div>
                    <div className="text-[10px] opacity-60 mt-0.5">{f.desc}</div>
                    {formation === f.value && (
                      <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Phase Section */}
        <div className="border-b border-white/5">
          <SectionHeader title="Phase of Play" section="phase" icon={<Target size={16} />} />
          {expandedSection === 'phase' && (
            <div className="px-4 pb-4">
              <div className="grid grid-cols-2 gap-2">
                {phases.map(p => (
                  <button
                    key={p.value}
                    onClick={() => setPhase(p.value)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                      phase === p.value
                        ? 'bg-blue-600/30 border-blue-500/50 text-blue-300'
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {p.icon}
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Field Area Section */}
        <div className="border-b border-white/5">
          <SectionHeader title="Field Area" section="area" icon={<MapPin size={16} />} />
          {expandedSection === 'area' && (
            <div className="px-4 pb-4 space-y-1.5">
              {areas.map(a => (
                <button
                  key={a.value}
                  onClick={() => setFieldArea(a.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                    fieldArea === a.value
                      ? 'bg-amber-600/25 text-amber-300 font-medium'
                      : 'text-white/60 hover:bg-white/5 hover:text-white/80'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Display Options */}
        <div className="border-b border-white/5">
          <SectionHeader title="Display" section="display" icon={<Eye size={16} />} />
          {expandedSection === 'display' && (
            <div className="px-4 pb-4 space-y-2">
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="flex items-center gap-2 text-sm text-white/70 group-hover:text-white/90">
                  <Hash size={14} />
                  Jersey Numbers
                </span>
                <button
                  onClick={() => setShowNumbers(!showNumbers)}
                  className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                    showNumbers ? 'bg-emerald-500' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                      showNumbers ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </label>
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="flex items-center gap-2 text-sm text-white/70 group-hover:text-white/90">
                  <Tag size={14} />
                  Position Labels
                </span>
                <button
                  onClick={() => setShowRoles(!showRoles)}
                  className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                    showRoles ? 'bg-emerald-500' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                      showRoles ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </label>
            </div>
          )}
        </div>

        {/* Selected Player Info */}
        <div className="border-b border-white/5">
          <SectionHeader title="Player Info" section="player" icon={<Crosshair size={16} />} />
          {expandedSection === 'player' && (
            <div className="px-4 pb-4">
              {selectedPlayer ? (
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg ${
                        selectedPlayer.team === 'home'
                          ? 'bg-gradient-to-br from-red-500 to-red-700'
                          : 'bg-gradient-to-br from-blue-500 to-blue-700'
                      }`}
                    >
                      {selectedPlayer.number}
                    </div>
                    <div>
                      <div className="text-white font-semibold text-sm">
                        #{selectedPlayer.number} · {selectedPlayer.role}
                      </div>
                      <div className="text-white/40 text-xs capitalize">
                        {selectedPlayer.team} Team
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div className="bg-black/20 rounded-lg px-3 py-2">
                      <div className="text-white/40">X Position</div>
                      <div className="text-white font-mono font-semibold">
                        {(selectedPlayer.x / 10).toFixed(1)} yds
                      </div>
                    </div>
                    <div className="bg-black/20 rounded-lg px-3 py-2">
                      <div className="text-white/40">Y Position</div>
                      <div className="text-white font-mono font-semibold">
                        {(selectedPlayer.y / 10).toFixed(1)} yds
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => togglePlayerFocus(selectedPlayer.id)}
                    className={`w-full py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      selectedPlayer.isFocused
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {selectedPlayer.isFocused ? 'Remove Focus' : 'Focus Player'}
                  </button>
                </div>
              ) : (
                <div className="text-center py-6 text-white/30 text-sm">
                  <Crosshair size={24} className="mx-auto mb-2 opacity-50" />
                  Click a player to select
                </div>
              )}
            </div>
          )}
        </div>

        {/* Team Rosters */}
        <div className="border-b border-white/5">
          <SectionHeader title="Team Roster" section="roster" icon={<Users size={16} />} />
          {expandedSection === 'roster' && (
            <div className="px-4 pb-4 space-y-3">
              {/* Home Team */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-white/70 text-xs font-semibold uppercase tracking-wider">Home</span>
                </div>
                <div className="space-y-1">
                  {players
                    .filter(p => p.team === 'home')
                    .map(p => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPlayerId(p.id)}
                        className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                          selectedPlayerId === p.id
                            ? 'bg-red-500/20 text-red-300'
                            : 'text-white/50 hover:bg-white/5 hover:text-white/70'
                        }`}
                      >
                        <span className="font-mono font-bold w-5 text-right">{p.number}</span>
                        <span>{p.role}</span>
                        {p.isFocused && (
                          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400" />
                        )}
                      </button>
                    ))}
                </div>
              </div>
              {/* Away Team */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-white/70 text-xs font-semibold uppercase tracking-wider">Away</span>
                </div>
                <div className="space-y-1">
                  {players
                    .filter(p => p.team === 'away')
                    .map(p => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPlayerId(p.id)}
                        className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                          selectedPlayerId === p.id
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'text-white/50 hover:bg-white/5 hover:text-white/70'
                        }`}
                      >
                        <span className="font-mono font-bold w-5 text-right">{p.number}</span>
                        <span>{p.role}</span>
                        {p.isFocused && (
                          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400" />
                        )}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <button
          onClick={resetPositions}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-lg text-white/70 hover:text-white text-sm font-medium transition-all duration-200"
        >
          <RotateCcw size={14} />
          Reset Positions
        </button>
      </div>
    </div>
  );
};

export default ControlPanel;
