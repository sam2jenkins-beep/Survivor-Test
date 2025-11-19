
import React, { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { Player } from '../types';
import { Plus, Trash2, User, AlertTriangle } from 'lucide-react';

interface AllianceTrackerProps {
  players: Player[];
  setPlayers: React.Dispatch<React.SetStateAction<Player[]>>;
}

const AllianceTracker: React.FC<AllianceTrackerProps> = ({ players, setPlayers }) => {
  const [newPlayerName, setNewPlayerName] = useState('');

  const addPlayer = () => {
    if (!newPlayerName.trim()) return;
    const newPlayer: Player = {
      id: Date.now().toString(),
      name: newPlayerName,
      trustLevel: 50,
      strategicValue: 50,
      notes: '',
      status: 'active'
    };
    setPlayers([...players, newPlayer]);
    setNewPlayerName('');
  };

  const updatePlayer = (id: string, field: keyof Player, value: any) => {
    setPlayers(players.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const removePlayer = (id: string) => {
    if (window.confirm("Remove this player?")) {
      setPlayers(players.filter(p => p.id !== id));
    }
  };

  // Custom Tooltip for the Chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-800 p-3 border border-slate-600 rounded shadow-xl z-50">
          <p className="font-bold text-white">{data.name}</p>
          <p className="text-xs text-emerald-400">Trust: {data.trustLevel}</p>
          <p className="text-xs text-blue-400">Strategy: {data.strategicValue}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6">
      {/* Chart Section */}
      <div className="flex-1 bg-slate-900 rounded-xl p-4 border border-slate-800 flex flex-col">
        <div className="mb-4 flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-white">Tribe Dynamics</h2>
            <p className="text-slate-500 text-sm">Visualizing Trust vs. Threat Level</p>
          </div>
          <div className="hidden md:flex gap-2 text-[10px] uppercase font-bold text-slate-600">
             <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full"></span>Me</span>
             <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-500 rounded-full"></span>Danger</span>
             <span className="flex items-center gap-1"><span className="w-2 h-2 bg-orange-500 rounded-full"></span>Others</span>
          </div>
        </div>
        
        <div className="flex-1 w-full min-h-[300px] relative">
           {players.length < 2 && (
             <div className="absolute inset-0 flex items-center justify-center text-slate-600 z-10 pointer-events-none">
               <p>Add players to generate map</p>
             </div>
           )}
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
              <XAxis 
                type="number" 
                dataKey="strategicValue" 
                name="Strategic Value" 
                domain={[0, 100]} 
                stroke="#64748b"
                label={{ value: 'Strategic Threat →', position: 'bottom', fill: '#64748b', offset: 0 }}
                tick={{fontSize: 10}}
              />
              <YAxis 
                type="number" 
                dataKey="trustLevel" 
                name="Trust" 
                domain={[0, 100]} 
                stroke="#64748b"
                label={{ value: 'Trust Level →', angle: -90, position: 'insideLeft', fill: '#64748b' }}
                tick={{fontSize: 10}}
              />
              <ZAxis range={[150, 400]} />
              <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
              <ReferenceLine x={50} stroke="#334155" strokeDasharray="3 3" />
              <ReferenceLine y={50} stroke="#334155" strokeDasharray="3 3" />
              <Scatter data={players} fill="#f97316">
                {players.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.id === '1' ? '#22c55e' : (entry.trustLevel < 40 && entry.strategicValue > 60) ? '#ef4444' : '#f97316'} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] md:text-xs text-center text-slate-500 font-mono">
          <div className="p-2 bg-slate-950/30 border border-slate-800 rounded flex flex-col items-center justify-center h-16">
             <AlertTriangle size={14} className="mb-1 text-red-500"/>
             DANGEROUS ENEMY
             <span className="opacity-50 text-[9px]">(High Strat, Low Trust)</span>
          </div>
          <div className="p-2 bg-slate-950/30 border border-slate-800 rounded flex flex-col items-center justify-center h-16">
             <User size={14} className="mb-1 text-orange-500"/>
             MAIN ALLIANCE
             <span className="opacity-50 text-[9px]">(High Strat, High Trust)</span>
          </div>
          <div className="p-2 bg-slate-950/30 border border-slate-800 rounded flex flex-col items-center justify-center h-16">
             <User size={14} className="mb-1 text-slate-500"/>
             GOAT / PAWN
             <span className="opacity-50 text-[9px]">(Low Strat, Low Trust)</span>
          </div>
          <div className="p-2 bg-slate-950/30 border border-slate-800 rounded flex flex-col items-center justify-center h-16">
             <User size={14} className="mb-1 text-blue-500"/>
             LOYAL SOLDIER
             <span className="opacity-50 text-[9px]">(Low Strat, High Trust)</span>
          </div>
        </div>
      </div>

      {/* List/Edit Section */}
      <div className="w-full lg:w-96 bg-slate-900 rounded-xl p-4 border border-slate-800 overflow-hidden flex flex-col h-[500px] lg:h-auto">
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Add Player Name"
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:border-orange-500 outline-none"
          />
          <button onClick={addPlayer} disabled={!newPlayerName.trim()} className="bg-orange-600 disabled:bg-slate-800 text-white p-2 rounded-lg hover:bg-orange-700 transition-colors">
            <Plus size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {players.map((player) => (
            <div key={player.id} className={`bg-slate-800 p-3 rounded-lg border ${player.id === '1' ? 'border-emerald-500/30' : 'border-slate-700'} hover:border-orange-500/50 transition-colors`}>
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${player.id === '1' ? 'bg-emerald-500' : 'bg-orange-500'}`}></div>
                  <span className="font-bold text-slate-200 text-sm">{player.name} {player.id === '1' && '(You)'}</span>
                </div>
                {player.id !== '1' && (
                  <button onClick={() => removePlayer(player.id)} className="text-slate-600 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500 mb-1">
                    <span>Trust</span>
                    <span className={player.trustLevel > 70 ? 'text-emerald-400' : player.trustLevel < 30 ? 'text-red-400' : 'text-slate-400'}>{player.trustLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={player.trustLevel}
                    onChange={(e) => updatePlayer(player.id, 'trustLevel', parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500 mb-1">
                    <span>Threat Level</span>
                    <span className={player.strategicValue > 70 ? 'text-red-400' : 'text-slate-400'}>{player.strategicValue}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={player.strategicValue}
                    onChange={(e) => updatePlayer(player.id, 'strategicValue', parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-orange-500"
                  />
                </div>
                <input 
                  type="text" 
                  placeholder="Notes (e.g., 'Has Idol', 'Annoying')"
                  value={player.notes}
                  onChange={(e) => updatePlayer(player.id, 'notes', e.target.value)}
                  className="w-full bg-slate-900/50 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-slate-500"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AllianceTracker;
