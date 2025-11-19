import React, { useState } from 'react';
import { getWikiContent } from '../services/geminiService';
import { Flame, CloudRain, Fish, Brain, Search } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const SurvivalWiki: React.FC = () => {
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const topics = [
    { id: 'fire', label: 'Fire Making (Flint)', icon: Flame, prompt: 'how to start a fire with flint and steel in damp conditions' },
    { id: 'shelter', label: 'Shelter Building', icon: CloudRain, prompt: 'how to build a waterproof A-frame shelter with palm fronds and wood' },
    { id: 'food', label: 'Foraging & Fishing', icon: Fish, prompt: 'basic spearfishing techniques and safe coconuts opening' },
    { id: 'mental', label: 'Mental Resilience', icon: Brain, prompt: 'stoic techniques for dealing with hunger and paranoia' },
  ];

  const handleTopicClick = async (topic: typeof topics[0]) => {
    setActiveTopic(topic.id);
    setLoading(true);
    setContent(null);
    const result = await getWikiContent(topic.prompt);
    setContent(result);
    setLoading(false);
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
        <h2 className="text-2xl font-bold text-white mb-4">Survival Knowledge Base</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {topics.map((topic) => {
            const Icon = topic.icon;
            const isActive = activeTopic === topic.id;
            return (
              <button
                key={topic.id}
                onClick={() => handleTopicClick(topic)}
                className={`p-4 rounded-xl border transition-all flex flex-col items-center justify-center gap-2 ${
                  isActive 
                    ? 'bg-orange-600 border-orange-500 text-white' 
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <Icon size={24} />
                <span className="font-medium text-sm">{topic.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 bg-slate-900 rounded-xl p-8 border border-slate-800 overflow-y-auto relative min-h-[300px]">
        {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-10">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        )}
        
        {content ? (
          <div className="prose prose-invert max-w-none">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-600">
            <Search size={48} className="mb-4 opacity-50" />
            <p className="text-lg">Select a topic above to load survival data.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SurvivalWiki;
