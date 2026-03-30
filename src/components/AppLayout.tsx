import React, { useState } from 'react';
import { TacticalProvider } from '@/contexts/TacticalContext';
import Header from '@/components/soccer/Header';
import SoccerField from '@/components/soccer/SoccerField';
import ControlPanel from '@/components/soccer/ControlPanel';
import MobileControls from '@/components/soccer/MobileControls';
import FieldToolbar from '@/components/soccer/FieldToolbar';
import Legend from '@/components/soccer/Legend';

const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <TacticalProvider>
      <div className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden">
        {/* Header */}
        <Header
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(prev => !prev)}
        />

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Field Area */}
          <div className="flex-1 flex flex-col relative overflow-hidden">
            {/* Floating toolbar */}
            <FieldToolbar />

            {/* Soccer Field */}
            <div className="flex-1 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
              <SoccerField />
            </div>

            {/* Legend bar */}
            <Legend />

            {/* Mobile Controls */}
            <MobileControls />
          </div>

          {/* Sidebar - Desktop */}
          <div
            className={`hidden md:block transition-all duration-300 ease-in-out overflow-hidden ${
              sidebarOpen ? 'w-72' : 'w-0'
            }`}
          >
            <div className="w-72 h-full">
              <ControlPanel />
            </div>
          </div>

          {/* Sidebar - Mobile Overlay */}
          {sidebarOpen && (
            <div className="md:hidden fixed inset-0 z-40">
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setSidebarOpen(false)}
              />
              <div className="absolute right-0 top-14 bottom-0 w-72 animate-in slide-in-from-right">
                <ControlPanel />
              </div>
            </div>
          )}
        </div>
      </div>
    </TacticalProvider>
  );
};

export default AppLayout;
