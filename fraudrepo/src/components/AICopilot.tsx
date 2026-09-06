import React, { useState } from 'react';
import { Send, Cpu, User, Sparkles, MessageSquare, CornerDownLeft } from 'lucide-react';
import { api } from '../services/api';
import type { Transaction } from '../types';

interface AICopilotProps {
  transactions: Transaction[];
  onNavigate: (tab: string, extraData?: any) => void;
}

export const AICopilot: React.FC<AICopilotProps> = ({ transactions, onNavigate }) => {
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; rawHtml?: boolean }>>([
    { sender: 'ai', text: 'Operational sentinel online. Ask me to scan transactions, explain risk weights, list hotspots, or outline investigation details.' }
  ]);
  const [inputValue, setInputValue] = useState('');

  const sampleQuestions = [
    'Show highest risk customers',
    'Why was transaction TXN-10582 flagged?',
    'Show top fraud hotspots',
    'Generate fraud report summary'
  ];

  const handleSmartQuestion = (question: string) => {
    setInputValue(question);
    submitQuestion(question);
  };

  const submitQuestion = async (questionText: string) => {
    if (!questionText.trim()) return;

    const userMsg = { sender: 'user' as const, text: questionText };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    // Add thinking indicator bubble
    const loadingMsg = { sender: 'ai' as const, text: 'Fortress Sentinel agent is thinking...' };
    setMessages(prev => [...prev, loadingMsg]);

    try {
      const response = await api.chatCopilot(questionText);
      setMessages(prev => prev.slice(0, -1).concat({
        sender: 'ai',
        text: response.text,
        rawHtml: true
      }));
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.slice(0, -1).concat({
        sender: 'ai',
        text: 'Error contacting Fortress AI Engine. Please check server logs.'
      }));
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      submitQuestion(inputValue);
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
          AI Copilot Command Center
        </h1>
        <p className="text-sm text-slate-400 font-mono mt-1">
          Chat with the underlying sentinel reasoning engine to run queries, trace TXNs, and generate summaries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Helper Cards */}
        <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 space-y-4 lg:col-span-1">
          <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-indigo-400" /> Smart Commands
          </h3>
          
          <div className="space-y-2.5">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSmartQuestion(q)}
                className="w-full p-3 bg-slate-900/50 hover:bg-slate-800/40 border border-slate-800 hover:border-indigo-500/30 rounded-lg text-left text-xs font-mono text-slate-300 transition-all block"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Widget Panel */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 lg:col-span-3 flex flex-col justify-between min-h-[460px] space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-indigo-400" /> Sentinel Conversational Node
            </h3>
            <span className="text-xs font-mono text-slate-500 bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded">
              ENSEMBLE L4 AGENT
            </span>
          </div>

          {/* Chat message logs */}
          <div className="flex-1 bg-slate-950/80 rounded-lg border border-slate-800 p-4 space-y-4 overflow-y-auto max-h-[300px]">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-3 text-xs max-w-2xl ${msg.sender === 'user' ? 'ml-auto justify-end' : ''}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                    <Cpu className="w-4.5 h-4.5" />
                  </div>
                )}
                <div className={`p-3.5 rounded-lg border leading-relaxed font-sans ${msg.sender === 'user' ? 'bg-indigo-600 border-indigo-500/30 text-white font-medium rounded-tr-none' : 'bg-slate-900 border-slate-800 text-slate-200 rounded-tl-none'}`}>
                  {/* Render simple markdown boldings and list breaks */}
                  {msg.text.split('\n').map((line, lIdx) => {
                    // Simple replacement of markdown for clean UI formatting
                    let cleanLine = line
                      .replace(/\*\*(.*?)\*\*/g, '$1')
                      .replace(/\*(.*?)\*/g, '$1');

                    return (
                      <p key={lIdx} className={line.startsWith('-') || line.match(/^\d+\./) ? 'ml-2 pl-2 border-l border-slate-800 my-1 font-mono text-[11px]' : 'my-1'}>
                        {cleanLine}
                      </p>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Typing inputs */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask Copilot a question (e.g. Why was TXN-10582 flagged?)..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              className="flex-1 px-4 py-3 bg-slate-950 border border-indigo-500/20 rounded-lg text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={() => submitQuestion(inputValue)}
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg border border-indigo-400/20 uppercase tracking-wider flex items-center gap-1.5 transition-colors shrink-0"
            >
              Send <Send className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
