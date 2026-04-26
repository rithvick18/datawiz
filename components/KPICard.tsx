import React from 'react';
import { KPI } from '../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  kpi: KPI;
}

export const KPICard: React.FC<KPICardProps> = ({ kpi }) => {
  const isPositive = kpi.change > 0;
  const isNeutral = kpi.change === 0;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg hover:shadow-slate-900/50 transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider">{kpi.label}</h3>
        <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${
          isPositive ? 'bg-emerald-500/10 text-emerald-400' : 
          isNeutral ? 'bg-slate-500/10 text-slate-400' : 'bg-rose-500/10 text-rose-400'
        }`}>
          {isPositive ? <TrendingUp size={14} className="mr-1" /> : 
           isNeutral ? <Minus size={14} className="mr-1" /> : 
           <TrendingDown size={14} className="mr-1" />}
          {Math.abs(kpi.change)}%
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-white tracking-tight">{kpi.value}</span>
        <span className="text-slate-500 text-xs">{kpi.changeLabel}</span>
      </div>
    </div>
  );
};
