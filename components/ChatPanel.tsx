
import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ChevronDown, ChevronUp, Bot, User } from 'lucide-react';
import { ChatMessage, AppTheme } from '../types';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  loading: boolean;
  theme: AppTheme;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ messages, onSendMessage, loading, theme }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("💬 ChatPanel handleSubmit:", { input, loading });
    if (!input.trim() || loading) return;
    onSendMessage(input);
    setInput("");
  };

  return (
    <div className={`fixed bottom-0 right-4 md:right-8 z-40 transition-all duration-300 ease-in-out flex flex-col ${isOpen ? 'h-[500px]' : 'h-14'} w-full max-w-md`}>
      {/* Header */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="bg-slate-800 border-t border-x border-slate-700 rounded-t-xl p-3 flex items-center justify-between cursor-pointer shadow-2xl hover:bg-slate-750 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full bg-gradient-to-br from-${theme}-500 to-purple-600 flex items-center justify-center shadow-lg`}>
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">AI Copilot</h3>
            {!isOpen && <p className="text-[10px] text-slate-400">Click to expand</p>}
          </div>
        </div>
        <button className="text-slate-400 hover:text-white transition-colors">
          {isOpen ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
        </button>
      </div>

      {/* Body */}
      {isOpen && (
        <div className="flex-1 bg-slate-900/95 backdrop-blur-xl border-x border-slate-700 flex flex-col min-h-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {messages.length === 0 && (
              <div className="text-center mt-8 text-slate-500 text-sm">
                <p>Ask me to refine the dashboard, filter data, or change chart types.</p>
              </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-slate-700 text-slate-300' : `bg-${theme}-600 text-white`}`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${msg.role === 'user'
                    ? 'bg-slate-800 text-slate-200 rounded-tr-none border border-slate-700'
                    : `bg-${theme}-600/10 text-${theme}-100 rounded-tl-none border border-${theme}-500/20`
                  }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className={`w-8 h-8 rounded-full bg-${theme}-600 flex-shrink-0 flex items-center justify-center`}>
                  <Bot size={16} className="text-white" />
                </div>
                <div className={`bg-${theme}-600/10 text-${theme}-300 rounded-2xl rounded-tl-none px-4 py-3 border border-${theme}-500/20 flex items-center gap-2`}>
                  <span className={`w-2 h-2 bg-${theme}-400 rounded-full animate-bounce`} style={{ animationDelay: '0ms' }}></span>
                  <span className={`w-2 h-2 bg-${theme}-400 rounded-full animate-bounce`} style={{ animationDelay: '150ms' }}></span>
                  <span className={`w-2 h-2 bg-${theme}-400 rounded-full animate-bounce`} style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-slate-800 bg-slate-900">
            <form onSubmit={handleSubmit} className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your instruction..."
                className={`w-full bg-slate-800 text-white pl-4 pr-12 py-3 rounded-xl border border-slate-700 focus:outline-none focus:border-${theme}-500 focus:ring-1 focus:ring-${theme}-500 text-sm`}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className={`absolute right-2 top-2 p-1.5 bg-${theme}-600 hover:bg-${theme}-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg transition-colors`}
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
