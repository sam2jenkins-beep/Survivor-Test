
import React, { useState, useRef, useEffect } from 'react';
import { Message, GamePhase } from '../types';
import { chatWithAdvisor } from '../services/geminiService';
import { Send, User, Bot, Loader2, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  currentPhase: GamePhase;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ currentPhase, messages, setMessages }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial welcome message if empty
  useEffect(() => {
    if (messages.length === 0) {
       setMessages([{ 
         role: 'model', 
         text: `Bonjour. I am ready to assist with your ${currentPhase} strategy. What is your main concern right now?`, 
         timestamp: Date.now() 
       }]);
    }
  }, [currentPhase, messages.length, setMessages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Convert messages to history format for API
    const history = messages.map(m => ({ role: m.role, text: m.text }));
    
    const responseText = await chatWithAdvisor(history, input, currentPhase);
    
    const aiMsg: Message = { role: 'model', text: responseText, timestamp: Date.now() };
    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  const clearChat = () => {
    if (window.confirm("Clear chat history?")) {
      setMessages([{ role: 'model', text: "History cleared. Fresh slate.", timestamp: Date.now() }]);
    }
  }

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      <div className="bg-slate-900 p-4 border-b border-slate-800 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-orange-500 flex items-center gap-2">
            <Bot className="w-5 h-5" />
            Strategy Council
          </h2>
          <span className="text-xs text-slate-500 uppercase tracking-wider">Phase: {currentPhase}</span>
        </div>
        <button onClick={clearChat} className="text-slate-600 hover:text-red-500 transition-colors" title="Clear History">
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-950">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-orange-700 text-white rounded-br-none shadow-lg shadow-orange-900/20' 
                : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
            }`}>
              <div className="flex items-center gap-2 mb-2 opacity-50 text-[10px] uppercase tracking-wider font-bold">
                {msg.role === 'user' ? <User size={10} /> : <Bot size={10} />}
                <span>{msg.role === 'user' ? 'You' : 'Advisor'}</span>
              </div>
              <div className="prose prose-invert prose-sm leading-relaxed">
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 rounded-2xl rounded-bl-none p-4 flex items-center gap-2 border border-slate-700">
              <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
              <span className="text-sm text-slate-400">Analyzing game state...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Ask for advice on ${currentPhase.toLowerCase()}...`}
            className="flex-1 bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-orange-600 hover:bg-orange-700 disabled:bg-slate-800 disabled:text-slate-600 text-white px-4 py-3 rounded-lg transition-colors flex items-center gap-2 font-bold shadow-lg shadow-orange-900/30"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
