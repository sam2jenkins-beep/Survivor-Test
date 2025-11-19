
import React from 'react';
import { ViewState, GamePhase } from '../types';
import { Flame, MessageSquare, Users, Map, BookOpen, Tent, Settings } from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  currentPhase: GamePhase;
  setPhase: (phase: GamePhase) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, currentPhase, setPhase }) => {
  const navItems = [
    { id: ViewState.DASHBOARD, label: 'Base Camp', icon: Tent },
    { id: ViewState.CHAT, label: 'Strategy Coach', icon: MessageSquare },
    { id: ViewState.SCENARIO, label: 'Simulations', icon: Flame },
    { id: ViewState.ALLIANCE, label: 'Alliance Tracker', icon: Users },
    { id: ViewState.WIKI, label: 'Survival Wiki', icon: BookOpen },
  ];

  return (
    <div className="w-20 md:w-72 bg-slate-950 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center justify-center md:justify-start gap-3 border-b border-slate-800 bg-slate-900/50">
        <Map className="text-orange-500 w-8 h-8" />
        <div>
          <span className="text-xl font-bold text-orange-500 hidden md:block tracking-tight">SOLE SURVIVOR</span>
          <span className="text-xs text-slate-500 hidden md:block tracking-widest">QUÉBEC PREP</span>
        </div>
      </div>

      <div className="p-4 md:px-6 md:pt-6">
        <label className="text-xs font-bold text-slate-500 uppercase mb-2 hidden md:block">Game Phase</label>
        <div className="relative group">
           <select 
            value={currentPhase}
            onChange={(e) => setPhase(e.target.value as GamePhase)}
            className="w-full appearance-none bg-slate-900 text-orange-400 text-xs md:text-sm font-medium py-2 px-3 pr-8 rounded border border-slate-800 focus:border-orange-500 focus:outline-none cursor-pointer"
          >
            {Object.values(GamePhase).map((phase) => (
              <option key={phase} value={phase}>{phase}</option>
            ))}
          </select>
          <Settings className="w-3 h-3 text-slate-500 absolute right-3 top-3 pointer-events-none hidden md:block" />
        </div>
      </div>

      <nav className="flex-1 py-4 space-y-1 px-3">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-orange-400'
              }`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-orange-400'}`} />
              <span className="font-medium hidden md:block text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 bg-slate-900/30">
        <div className="bg-slate-800/50 rounded-lg p-3 hidden md:block border border-slate-800">
          <p className="text-[10px] text-slate-500 font-mono mb-1 uppercase">Secure Connection</p>
          <p className="text-xs text-emerald-400 font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            OFFLINE READY
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
