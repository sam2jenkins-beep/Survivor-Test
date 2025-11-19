
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import ScenarioSimulator from './components/ScenarioSimulator';
import AllianceTracker from './components/AllianceTracker';
import SurvivalWiki from './components/SurvivalWiki';
import { ViewState, GamePhase, Player, Message, AppData } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [currentPhase, setCurrentPhase] = useState<GamePhase>(GamePhase.PRE_GAME);
  
  // Global State for persistence
  const [messages, setMessages] = useState<Message[]>([]);
  const [players, setPlayers] = useState<Player[]>([
    { id: '1', name: 'Me', trustLevel: 100, strategicValue: 50, notes: 'The Hero', status: 'active' },
    { id: '2', name: 'Rival', trustLevel: 10, strategicValue: 90, notes: 'Dangerous strategist', status: 'active' },
    { id: '3', name: 'Goat', trustLevel: 80, strategicValue: 20, notes: 'Easy vote', status: 'active' },
  ]);

  const exportData = () => {
    const data: AppData = {
      phase: currentPhase,
      messages: messages,
      players: players,
      timestamp: new Date().toISOString(),
      app: 'SurvivorQuebecPrep'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survivor-prep-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string) as AppData;
        if (data.app === 'SurvivorQuebecPrep') {
          if (data.phase) setCurrentPhase(data.phase);
          if (data.messages) setMessages(data.messages);
          if (data.players) setPlayers(data.players);
          alert("Mission Control: Data successfully restored.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to load file. Corrupt data?");
      }
    };
    reader.readAsText(file);
  };

  const renderView = () => {
    switch (currentView) {
      case ViewState.CHAT:
        return <ChatInterface currentPhase={currentPhase} messages={messages} setMessages={setMessages} />;
      case ViewState.SCENARIO:
        return <ScenarioSimulator currentPhase={currentPhase} />;
      case ViewState.ALLIANCE:
        return <AllianceTracker players={players} setPlayers={setPlayers} />;
      case ViewState.WIKI:
        return <SurvivalWiki />;
      case ViewState.DASHBOARD:
      default:
        return (
          <Dashboard 
            setView={setCurrentView} 
            currentPhase={currentPhase} 
            onExport={exportData}
            onImport={importData}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans selection:bg-orange-500/30">
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView} 
        currentPhase={currentPhase}
        setPhase={setCurrentPhase}
      />
      
      <main className="flex-1 h-screen overflow-hidden relative">
         {/* Decorative Background Element */}
         <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 -z-10"></div>
         
        <div className="h-full w-full p-4 md:p-6 max-w-[1600px] mx-auto animate-fade-in">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
