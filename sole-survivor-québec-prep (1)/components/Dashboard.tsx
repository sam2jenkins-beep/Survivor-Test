
import React, { useEffect, useState } from 'react';
import { ViewState, GamePhase } from '../types';
import { ArrowRight, AlertCircle, Download, Upload, Shield, Activity } from 'lucide-react';
import { getPhaseBriefing } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface DashboardProps {
  setView: (view: ViewState) => void;
  currentPhase: GamePhase;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setView, currentPhase, onExport, onImport }) => {
  const [briefing, setBriefing] = useState<string>("");
  const [loadingBriefing, setLoadingBriefing] = useState(false);

  useEffect(() => {
    const fetchBriefing = async () => {
      setLoadingBriefing(true);
      const text = await getPhaseBriefing(currentPhase);
      setBriefing(text);
      setLoadingBriefing(false);
    };
    fetchBriefing();
  }, [currentPhase]);

  return (
    <div className="h-full overflow-y-auto pb-12">
      <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Status Report</h1>
          <p className="text-slate-400">System Active. Monitoring <span className="text-orange-500 font-semibold">{currentPhase}</span> parameters.</p>
        </div>
        <div className="flex gap-2">
          <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors border border-slate-700">
            <Upload size={16} />
            <span className="hidden sm:inline">Load Data</span>
            <input type="file" accept=".json" onChange={onImport} className="hidden" />
          </label>
          <button onClick={onExport} className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors border border-slate-700">
            <Download size={16} />
            <span className="hidden sm:inline">Save Data</span>
          </button>
        </div>
      </header>

      {/* Phase Intel Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-6 border border-slate-700 mb-8 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Activity size={120} />
        </div>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Shield className="text-orange-500" size={20} />
          Strategic Priorities: {currentPhase}
        </h3>
        <div className="prose prose-invert prose-sm max-w-none z-10 relative">
          {loadingBriefing ? (
            <div className="animate-pulse space-y-2">
              <div className="h-4 bg-slate-700 rounded w-3/4"></div>
              <div className="h-4 bg-slate-700 rounded w-1/2"></div>
              <div className="h-4 bg-slate-700 rounded w-5/6"></div>
            </div>
          ) : (
            <ReactMarkdown>{briefing}</ReactMarkdown>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Quick Stats / Cards */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 relative overflow-hidden group hover:border-orange-500/50 transition-all hover:-translate-y-1 cursor-pointer" onClick={() => setView(ViewState.CHAT)}>
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <h3 className="text-xl font-semibold text-white mb-2">Consult Advisor</h3>
          <p className="text-slate-400 text-sm mb-4">Get specific advice for {currentPhase} maneuvers.</p>
          <div className="flex items-center text-orange-500 text-sm font-medium">
            Open Chat <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 relative overflow-hidden group hover:border-blue-500/50 transition-all hover:-translate-y-1 cursor-pointer" onClick={() => setView(ViewState.ALLIANCE)}>
           <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <h3 className="text-xl font-semibold text-white mb-2">Tribe Analysis</h3>
          <p className="text-slate-400 text-sm mb-4">Map out trust levels. Identify the swing vote.</p>
          <div className="flex items-center text-blue-500 text-sm font-medium">
            Open Tracker <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 relative overflow-hidden group hover:border-red-500/50 transition-all hover:-translate-y-1 cursor-pointer" onClick={() => setView(ViewState.SCENARIO)}>
           <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <h3 className="text-xl font-semibold text-white mb-2">Run Simulation</h3>
          <p className="text-slate-400 text-sm mb-4">Practice responses for blindsides and dilemmas.</p>
          <div className="flex items-center text-red-500 text-sm font-medium">
            Start Sim <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      <div className="bg-orange-950/20 border border-orange-900/50 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <AlertCircle className="text-orange-500 flex-shrink-0 mt-1" />
          <div>
            <h4 className="text-lg font-medium text-white mb-2">Confidentiality Protocol</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              This guide runs client-side. Use the "Save Data" button above to export your alliance notes and chat logs to a secure JSON file on your device. 
              Clear your browser cache after use on shared devices.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
