import React from 'react';

const Legend: React.FC = () => {
  return (
    <div className="hidden md:flex items-center gap-4 px-4 py-2 bg-slate-900/80 backdrop-blur-sm border-t border-white/5">
      <span className="text-white/30 text-[10px] font-semibold uppercase tracking-wider">Legend:</span>
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-full bg-gradient-to-br from-red-500 to-red-700 border border-white/30" />
        <span className="text-white/40 text-[11px]">Home</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 border border-white/30" />
        <span className="text-white/40 text-[11px]">Away</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-full border-2 border-dashed border-amber-400" />
        <span className="text-white/40 text-[11px]">Selected</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-full border-2 border-amber-400/50 animate-pulse" />
        <span className="text-white/40 text-[11px]">Focused</span>
      </div>
      <div className="flex-1" />
      <span className="text-white/20 text-[10px]">Drag players to reposition · Click to select · Field: 120 x 75 yds</span>
    </div>
  );
};

export default Legend;
