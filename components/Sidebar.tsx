
import React from 'react';
import { DashboardHistoryItem, AppTheme } from '../types';
import { Clock, ChevronLeft, PlusCircle } from 'lucide-react';

interface SidebarProps {
  history: DashboardHistoryItem[];
  currentId?: string;
  onSelect: (item: DashboardHistoryItem) => void;
  onNew: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  theme: AppTheme;
}

export const Sidebar: React.FC<SidebarProps> = ({ history, currentId, onSelect, onNew, isOpen, setIsOpen, theme }) => {
  return (
    <div className={`fixed left-0 top-16 bottom-0 z-20 bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col ${isOpen ? 'w-64' : 'w-0 opacity-0 overflow-hidden'}`}>
       <div className="p-4 flex flex-col gap-2">
          <button 
            onClick={onNew}
            className={`w-full flex items-center gap-2 bg-${theme}-600 hover:bg-${theme}-500 text-white p-3 rounded-lg font-medium transition-colors shadow-lg shadow-${theme}-500/20`}
          >
             <PlusCircle size={18} />
             <span>New Analysis</span>
          </button>
       </div>

       <div className="flex-1 overflow-y-auto custom-scrollbar px-2 pb-4">
          <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
             History
          </div>
          <div className="space-y-1">
             {history.length === 0 ? (
                <div className="text-sm text-slate-600 p-4 text-center italic">No dashboard history yet.</div>
             ) : (
                history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onSelect(item)}
                    className={`w-full text-left p-3 rounded-lg text-sm transition-all border border-transparent ${
                      item.id === currentId 
                        ? 'bg-slate-800 text-white border-slate-700 shadow-sm' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                  >
                     <div className="font-medium truncate">{item.data.title}</div>
                     <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                        <Clock size={10} />
                        {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </div>
                  </button>
                ))
             )}
          </div>
       </div>

       <div className="p-4 border-t border-slate-800">
          <button onClick={() => setIsOpen(false)} className="flex items-center gap-2 text-slate-500 hover:text-slate-300 text-sm transition-colors">
             <ChevronLeft size={16} />
             <span>Collapse Menu</span>
          </button>
       </div>
    </div>
  );
};
