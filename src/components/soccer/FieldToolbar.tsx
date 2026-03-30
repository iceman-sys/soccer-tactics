import React, { useState } from 'react';
import { useTactical } from '@/contexts/TacticalContext';
import { Grid3X3, RotateCcw, Save, Check } from 'lucide-react';

const FieldToolbar: React.FC = () => {
  const { fieldArea, setFieldArea, resetPositions, saveCurrentSetup, formation, phase } = useTactical();
  const [quickSaved, setQuickSaved] = useState(false);

  const handleQuickSave = () => {
    const name = `${formation} ${phase} — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    saveCurrentSetup(name, '');
    setQuickSaved(true);
    setTimeout(() => setQuickSaved(false), 1500);
  };

  return (
    <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
      {/* Quick save */}
      <button
        onClick={handleQuickSave}
        className={`w-8 h-8 rounded-lg backdrop-blur-sm border flex items-center justify-center transition-all ${
          quickSaved
            ? 'bg-emerald-600/40 border-emerald-500/30 text-emerald-300'
            : 'bg-black/40 border-white/10 text-white/50 hover:text-white hover:bg-black/60'
        }`}
        title="Quick save current setup"
      >
        {quickSaved ? <Check size={14} /> : <Save size={14} />}
      </button>
      {/* Reset */}
      <button
        onClick={resetPositions}
        className="w-8 h-8 rounded-lg bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-black/60 transition-all"
        title="Reset positions"
      >
        <RotateCcw size={14} />
      </button>
      {/* Cycle area */}
      <button
        onClick={() => {
          const areas: Array<'full' | 'defensive-third' | 'middle-third' | 'attacking-third'> = [
            'full', 'defensive-third', 'middle-third', 'attacking-third'
          ];
          const idx = areas.indexOf(fieldArea);
          setFieldArea(areas[(idx + 1) % areas.length]);
        }}
        className="w-8 h-8 rounded-lg bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-black/60 transition-all"
        title="Cycle field area"
      >
        <Grid3X3 size={14} />
      </button>
    </div>
  );
};

export default FieldToolbar;
