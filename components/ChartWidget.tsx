
import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ComposedChart
} from 'recharts';
import { ChartConfig, ChartType, DrillDownEvent, UserRole, AppTheme } from '../types';
import { Maximize2, Info, FileText, FileSpreadsheet, Table, Lock } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

interface ChartWidgetProps {
  config: ChartConfig;
  onExpand: (config: ChartConfig) => void;
  onDrillDown?: (event: DrillDownEvent) => void;
  selectedCategory?: string; // For cross-filter highlighting
  userRole?: UserRole;
  theme: AppTheme;
}

// Utility to transform strict schema data to Recharts flat object format
const transformData = (dataPoints: ChartConfig['data']) => {
  return dataPoints.map(point => {
    const flatPoint: any = { name: point.name };
    point.metrics.forEach(m => {
      flatPoint[m.key] = m.value;
    });
    return flatPoint;
  });
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700 p-4 rounded-xl shadow-2xl min-w-[200px] z-50 animate-in fade-in zoom-in-95 duration-150">
        <p className="text-slate-200 font-semibold mb-3 text-sm pb-2 border-b border-slate-700/50">
          {label}
        </p>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-6 text-sm group">
              <div className="flex items-center gap-2">
                <div 
                  className="w-2.5 h-2.5 rounded-full ring-2 ring-slate-800 shadow-sm" 
                  style={{ backgroundColor: entry.color, boxShadow: `0 0 10px ${entry.color}40` }} 
                />
                <span className="text-slate-400 group-hover:text-slate-300 transition-colors font-medium">
                  {entry.name}
                </span>
              </div>
              <span className="text-white font-mono font-bold tracking-tight">
                {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-2 border-t border-slate-700/50 text-[10px] text-slate-500 flex items-center gap-1">
          <Info size={12} />
          <span>Click to filter dashboard</span>
        </div>
      </div>
    );
  }
  return null;
};

export const ChartWidget: React.FC<ChartWidgetProps> = ({ config, onExpand, onDrillDown, selectedCategory, userRole = 'Admin', theme }) => {
  const data = useMemo(() => transformData(config.data), [config.data]);

  // Determine if this chart is affected by the selection highlighting
  // It is affected if one of its data points matches the selectedCategory
  const hasMatch = useMemo(() => {
    if (!selectedCategory) return false;
    return data.some(d => String(d.name) === String(selectedCategory));
  }, [data, selectedCategory]);

  const getOpacity = (entryName: string) => {
    if (!hasMatch || !selectedCategory) return 1;
    return String(entryName) === String(selectedCategory) ? 1 : 0.3;
  };

  const getExportData = () => {
    const seriesMap = new Map(config.series.map(s => [s.key, s.name]));
    return config.data.map(point => {
      const row: any = { [config.xAxisKey || 'Name']: point.name };
      point.metrics.forEach(m => {
        const columnName = seriesMap.get(m.key) || m.key;
        row[columnName] = m.value;
      });
      return row;
    });
  };

  const handleExportCSV = () => {
    if (userRole === 'Viewer') return;
    const dataToExport = getExportData();
    const csv = Papa.unparse(dataToExport);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${config.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    if (userRole === 'Viewer') return;
    const dataToExport = getExportData();
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, `${config.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.xlsx`);
  };

  const handleDrillDownClick = () => {
     if (userRole === 'Viewer') return;
     if (onDrillDown) {
         // Explicitly set 'All' and type 'drilldown' to bypass cross-filtering and open modal
         onDrillDown({
             chartId: config.id,
             category: 'All', 
             value: 0,
             interactionType: 'drilldown'
         });
     }
  }

  // Handler for categorical charts (Bar, Line, Area, Combo)
  const handleCategoricalClick = (state: any) => {
    // Click on chart elements (bars, dots) triggers cross-filtering (selection)
    if (state && state.activePayload && state.activePayload.length > 0 && onDrillDown) {
      const payload = state.activePayload[0].payload;
      onDrillDown({
        chartId: config.id,
        category: payload.name,
        value: state.activePayload[0].value,
        interactionType: 'selection'
      });
    }
  };

  // Handler specifically for Pie charts
  const handlePieClick = (data: any, index: number) => {
    if (onDrillDown) {
      onDrillDown({
        chartId: config.id,
        category: data.name,
        value: data.value,
        seriesKey: config.series[0].key,
        interactionType: 'selection'
      });
    }
  };

  const renderChart = () => {
    const CommonProps = {
      data: data,
      margin: { top: 10, right: 30, left: 0, bottom: 0 },
      onClick: handleCategoricalClick,
      style: { cursor: 'pointer' } 
    };

    switch (config.type) {
      case ChartType.BAR:
        return (
          <BarChart {...CommonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.5} />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => value >= 1000 ? `${value / 1000}k` : value} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#334155', opacity: 0.2 }} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
            {config.series.map(s => (
              <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={60}>
                 {data.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={s.color} opacity={getOpacity(entry.name)} transition="opacity 0.3s" />
                 ))}
              </Bar>
            ))}
          </BarChart>
        );
      case ChartType.LINE:
        return (
          <LineChart {...CommonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.5} />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => value >= 1000 ? `${value / 1000}k` : value} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
            {config.series.map(s => (
              <Line 
                key={s.key} 
                type="monotone" 
                dataKey={s.key} 
                name={s.name} 
                stroke={s.color} 
                strokeWidth={3} 
                dot={{ fill: '#0f172a', stroke: s.color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: s.color, stroke: '#fff', strokeWidth: 2 }} 
                strokeOpacity={hasMatch ? 0.3 : 1}
              />
            ))}
          </LineChart>
        );
      case ChartType.AREA:
        return (
          <AreaChart {...CommonProps}>
            <defs>
              {config.series.map(s => (
                <linearGradient key={`grad-${s.key}`} id={`color${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={s.color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.5} />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => value >= 1000 ? `${value / 1000}k` : value} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
            {config.series.map(s => (
              <Area 
                key={s.key} 
                type="monotone" 
                dataKey={s.key} 
                name={s.name} 
                stroke={s.color} 
                strokeWidth={2}
                fill={`url(#color${s.key})`}
                activeDot={{ r: 6, fill: s.color, stroke: '#fff', strokeWidth: 2 }}
                strokeOpacity={hasMatch ? 0.3 : 1}
                fillOpacity={hasMatch ? 0.1 : 1}
              />
            ))}
          </AreaChart>
        );
      case ChartType.PIE:
        return (
          <PieChart>
             <Tooltip content={<CustomTooltip />} />
             <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
             <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={5}
              dataKey={config.series[0].key}
              nameKey="name"
              stroke="#1e293b"
              strokeWidth={2}
              onClick={handlePieClick}
              style={{ cursor: 'pointer' }}
            >
              {data.map((entry: any, index: number) => (
                <Cell 
                    key={`cell-${index}`} 
                    fill={config.series[0].color || ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]} 
                    opacity={getOpacity(entry.name)}
                />
              ))}
            </Pie>
          </PieChart>
        );
       case ChartType.COMBO:
          return (
            <ComposedChart {...CommonProps}>
               <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.5} />
               <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} dy={10} />
               <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
               <Tooltip content={<CustomTooltip />} cursor={{ fill: '#334155', opacity: 0.2 }} />
               <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
               {config.series.map(s => {
                  if (s.type === 'line') return <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={3} dot={{ fill: '#0f172a', stroke: s.color, strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: s.color, stroke: '#fff', strokeWidth: 2 }} strokeOpacity={hasMatch ? 0.3 : 1} />;
                  if (s.type === 'area') return <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} fill={s.color} stroke={s.color} fillOpacity={hasMatch ? 0.1 : 0.3} strokeWidth={2} activeDot={{ r: 6, fill: s.color, stroke: '#fff', strokeWidth: 2 }} strokeOpacity={hasMatch ? 0.3 : 1} />;
                  return (
                    <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={40}>
                        {data.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={s.color} opacity={getOpacity(entry.name)} />
                        ))}
                    </Bar>
                  );
               })}
            </ComposedChart>
          );
      default:
        return <div className="text-slate-500 flex items-center justify-center h-full">Chart Type Not Supported</div>;
    }
  };

  return (
    <div className={`bg-slate-800 border rounded-xl p-6 shadow-lg flex flex-col h-[400px] hover:border-slate-600 transition-all duration-300 group ${selectedCategory && hasMatch ? `ring-2 ring-${theme}-500/50 border-${theme}-500/50` : 'border-slate-700'}`}>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white tracking-tight">{config.title}</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-[90%]">{config.description}</p>
        </div>
        
        {/* Unified Toolbar */}
        <div className="flex items-center gap-1 bg-slate-700/30 p-1 rounded-lg border border-slate-700/50 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
             {userRole !== 'Viewer' ? (
                <>
                  <button 
                    onClick={handleDrillDownClick} 
                    className="text-slate-400 hover:text-emerald-400 transition-colors p-1.5 hover:bg-slate-700 rounded-md" 
                    title="View Underlying Data"
                  >
                      <Table size={16} />
                  </button>
                  <div className="w-px h-4 bg-slate-700 mx-1"></div>
                  <button 
                    onClick={handleExportCSV} 
                    className="text-slate-400 hover:text-emerald-400 transition-colors p-1.5 hover:bg-slate-700 rounded-md" 
                    title="Export CSV"
                  >
                      <FileText size={16} />
                  </button>
                  <button 
                    onClick={handleExportExcel} 
                    className="text-slate-400 hover:text-emerald-400 transition-colors p-1.5 hover:bg-slate-700 rounded-md" 
                    title="Export Excel"
                  >
                      <FileSpreadsheet size={16} />
                  </button>
                  <div className="w-px h-4 bg-slate-700 mx-1"></div>
                </>
             ) : (
                <>
                   <div className="flex items-center gap-2 px-2 py-1">
                      <Lock size={12} className="text-slate-500" />
                      <span className="text-[10px] text-slate-500 font-medium">Read Only</span>
                   </div>
                   <div className="w-px h-4 bg-slate-700 mx-1"></div>
                </>
             )}
            <button 
              onClick={() => onExpand(config)} 
              className={`text-slate-400 hover:text-${theme}-400 transition-colors p-1.5 hover:bg-slate-700 rounded-md`} 
              title="Expand"
            >
                <Maximize2 size={16} />
            </button>
        </div>
      </div>
      <div className="flex-1 w-full min-h-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
        <div className="absolute top-0 right-0 pointer-events-none p-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <span className="text-[10px] text-slate-400 bg-slate-900/90 px-2 py-1 rounded border border-slate-700 backdrop-blur-md shadow-lg">
              {userRole === 'Viewer' ? 'Interactive view' : 'Click to filter • Toolbar for data'}
           </span>
        </div>
      </div>
    </div>
  );
};
