
import React, { useState } from 'react';
import { generateScenario, evaluateMove } from '../services/geminiService';
import { GamePhase } from '../types';
import { Play, RotateCcw, AlertTriangle, CheckCircle, ShieldAlert, Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ScenarioSimulatorProps {
  currentPhase: GamePhase;
}

const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({ currentPhase }) => {
  const [scenario, setScenario] = useState<string | null>(null);
  const [userResponse, setUserResponse] = useState('');
  const [evaluation, setEvaluation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState<'Standard' | 'Nightmare'>('Standard');

  const handleNewScenario = async () => {
    setLoading(true);
    setScenario(null);
    setEvaluation(null);
    setUserResponse('');
    
    // Slight delay to simulate "thinking" even if offline
    setTimeout(async () => {
        const text = await generateScenario(currentPhase);
        setScenario(text);
        setLoading(false);
    }, 600);
  };

  const handleEvaluate = async () => {
    if (!scenario || !userResponse.trim()) return;
    setLoading(true);
    const result = await evaluateMove(scenario, userResponse, currentPhase);
    setEvaluation(result);
    setLoading(false);
  };

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto pb-10">
      {/* Left Panel: The Situation */}
      <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 flex flex-col min-h-[400px] shadow-lg">
        <div className="mb-6 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <ShieldAlert className="text-red-500" />
              Simulation
            </h2>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">{currentPhase}</p>
          </div>
          <div className="flex gap-2">
             <button 
               onClick={() => setDifficulty(d => d === 'Standard' ? 'Nightmare' : 'Standard')}
               className={`text-[10px] font-bold uppercase px-3 py-1 rounded border ${difficulty === 'Nightmare' ? 'bg-red-900/30 border-red-800 text-red-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
             >
               {difficulty} Mode
             </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-950 rounded-lg p-6 border border-slate-800 relative overflow-hidden mb-4 shadow-inner">
          {!scenario ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 z-10">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mb-4 border border-slate-800">
                 <Zap size={24} className="opacity-50 text-orange-500" />
              </div>
              <p className="text-center px-4 mb-4 max-w-xs">Test your instincts. A randomized scenario tailored to the <strong>{currentPhase}</strong> will appear.</p>
              <button 
                onClick={handleNewScenario} 
                disabled={loading}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-full transition-transform active:scale-95 shadow-lg shadow-orange-900/20 flex items-center gap-2"
              >
                {loading ? 'Loading...' : 'Start Sim'} <Play size={14} fill="currentColor"/>
              </button>
            </div>
          ) : (
            <div className="animate-fade-in">
               <div className="flex justify-between items-start mb-4 border-b border-slate-800 pb-2">
                 <h3 className="text-orange-500 font-bold uppercase tracking-widest text-xs">Current Dilemma</h3>
                 <button onClick={handleNewScenario} className="text-slate-600 hover:text-white transition-colors" title="Reroll">
                    <RotateCcw size={14} />
                 </button>
               </div>
               <div className="prose prose-invert prose-lg leading-relaxed">
                 <ReactMarkdown>{scenario}</ReactMarkdown>
               </div>
            </div>
          )}
        </div>

        <div className="relative">
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Your Strategic Move</label>
          <textarea
            value={userResponse}
            onChange={(e) => setUserResponse(e.target.value)}
            disabled={!!evaluation || !scenario || loading}
            placeholder="Describe exactly what you do, who you talk to, and how you lie..."
            className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-4 text-slate-200 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 transition-all resize-none disabled:opacity-50 placeholder:text-slate-600"
          />
          <div className="absolute bottom-4 right-4">
             <button
                onClick={handleEvaluate}
                disabled={!scenario || !userResponse.trim() || !!evaluation || loading}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 disabled:text-slate-600 text-white w-10 h-10 rounded-lg flex items-center justify-center transition-all shadow-lg"
                title="Commit Move"
              >
                {loading && scenario ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"/> : <Play size={18} fill="currentColor" />}
              </button>
          </div>
        </div>
      </div>

      {/* Right Panel: The Feedback */}
      <div className={`bg-slate-900 rounded-xl p-6 border border-slate-800 flex flex-col transition-all duration-500 shadow-lg ${evaluation ? 'opacity-100 translate-x-0' : 'lg:opacity-40 lg:grayscale filter blur-[1px]'}`}>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-6">
          <CheckCircle className={evaluation ? "text-emerald-500" : "text-slate-600"} />
          Jeff's Verdict
        </h2>

        <div className="flex-1 bg-slate-950 rounded-lg p-6 border border-slate-800 overflow-y-auto min-h-[300px]">
          {evaluation ? (
             <div className="prose prose-invert max-w-none animate-fade-in">
               <ReactMarkdown>{evaluation}</ReactMarkdown>
             </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-700 italic text-center p-8">
              <p className="mb-2 font-serif text-xl">"You have to dig deep!"</p>
              <p className="text-xs font-sans uppercase tracking-widest opacity-50">Commit a move to receive feedback</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScenarioSimulator;
