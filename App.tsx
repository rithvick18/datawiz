
import React, { useState, useRef, useEffect } from 'react';
import { generateDashboardConfig } from './services/geminiService';
import { DashboardData, LoadingState, ChartConfig, DrillDownEvent, FilterState, UserRole, ChatMessage, AuthUser, DashboardHistoryItem, AppTheme } from './types';
import { KPICard } from './components/KPICard';
import { ChartWidget } from './components/ChartWidget';
import { DrillDownModal } from './components/DrillDownModal';
import { ChatPanel } from './components/ChatPanel';
import { LoginScreen } from './components/LoginScreen';
import { Sidebar } from './components/Sidebar';
import { IntroPage } from './components/IntroPage';
import { CanvasPage } from './components/CanvasPage';
import { FeedbackWidget } from './components/FeedbackWidget';
import { LayoutDashboard, Sparkles, Loader2, RefreshCcw, X, Share2, FileJson, FileText, UploadCloud, FileSpreadsheet, Filter, Users, Shield, ShieldAlert, ShieldCheck, Menu, LogOut, History, LayoutGrid } from 'lucide-react';
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { findColumnForValue, aggregateChartData, applyRoleBasedSecurity, applyMockDataRLS, applyMockCrossFilter } from './utils/analytics';

const SUGGESTIONS = [
  "Retail Sales Performance 2024 by Region",
  "SaaS Monthly Recurring Revenue & Churn Analysis",
  "Manufacturing Production Efficiency & Defect Rates",
  "Website Traffic & User Acquisition Channels",
  "HR Employee Retention & Satisfaction Dashboard"
];

export default function App() {
  // Intro State
  const [showIntro, setShowIntro] = useState(true);
  const [theme, setTheme] = useState<AppTheme>('indigo');

  // Auth State
  const [user, setUser] = useState<AuthUser | null>(null);

  // App State
  const [prompt, setPrompt] = useState("");
  const [baseData, setBaseData] = useState<DashboardData | null>(null); // Original data
  const [displayData, setDisplayData] = useState<DashboardData | null>(null); // Filtered data for display
  const [loading, setLoading] = useState<LoadingState>({ status: 'idle' });
  const [expandedChart, setExpandedChart] = useState<ChartConfig | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [rawData, setRawData] = useState<any[]>([]); // The full uploaded dataset
  const [drillDownState, setDrillDownState] = useState<{ title: string, category: string, data: any[] } | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterState | null>(null);
  const [rlsLabel, setRlsLabel] = useState<string>(''); // Info about applied RLS
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // History State
  const [history, setHistory] = useState<DashboardHistoryItem[]>([]);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | undefined>(undefined);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Page Navigation State
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'canvas'>('dashboard');

  const dashboardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogin = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    setUser(null);
    setBaseData(null);
    setDisplayData(null);
    setHistory([]);
    setRawData([]);
    setChatHistory([]);
    setShowIntro(true); // Go back to intro on logout
  };

  const handleGenerate = async (query: string, datasetContext?: string) => {
    console.log("📊 handleGenerate called:", { query, hasDataset: !!datasetContext, displayData: !!displayData });
    if (!query.trim() && !datasetContext) return;

    if (!displayData && !datasetContext) {
      setRawData([]);
      setChatHistory([]);
    }

    let contextToUse = datasetContext;
    if (!contextToUse && rawData.length > 0) {
      contextToUse = JSON.stringify(rawData.slice(0, 50));
    }

    const isRefining = !!displayData;

    setLoading({
      status: 'loading',
      message: isRefining ? 'Updating dashboard...' : (datasetContext ? 'Processing dataset...' : 'Analyzing requirements...')
    });

    if (!isRefining) {
      setExpandedChart(null);
      setDrillDownState(null);
      setActiveFilter(null);
    }

    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: query }];
    setChatHistory(newHistory);

    try {
      if (!isRefining) await new Promise(r => setTimeout(r, 800));

      const dashboardConfig = await generateDashboardConfig(query, contextToUse, newHistory);

      setBaseData(dashboardConfig);

      // Save to History if it's a new dashboard (or major update)
      if (!isRefining) {
        const newItem: DashboardHistoryItem = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          prompt: query,
          data: dashboardConfig
        };
        setHistory(prev => [newItem, ...prev]);
        setCurrentHistoryId(newItem.id);
      }

      if (dashboardConfig.chatResponse) {
        setChatHistory(prev => [...prev, { role: 'model', content: dashboardConfig.chatResponse! }]);
      }

      setLoading({ status: 'success' });
    } catch (error) {
      console.error(error);
      setLoading({ status: 'error', message: 'Failed to generate dashboard. Please check your API key and try again.' });
      setChatHistory(prev => [...prev, { role: 'model', content: "I encountered an error while trying to update the dashboard. Please try again." }]);
    }
  };

  const handleHistorySelect = (item: DashboardHistoryItem) => {
    setBaseData(item.data);
    setCurrentHistoryId(item.id);
    // Reset interactive states
    setActiveFilter(null);
    setExpandedChart(null);
  };

  const handleNewDashboard = () => {
    setBaseData(null);
    setDisplayData(null);
    setPrompt("");
    setRawData([]);
    setChatHistory([]);
    setCurrentHistoryId(undefined);
    setSidebarOpen(false);
  };

  const handleChatSubmit = (message: string) => {
    handleGenerate(message);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading({ status: 'loading', message: `Reading ${file.name}...` });
    setChatHistory([]);

    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          setRawData(results.data);
          const jsonString = JSON.stringify(results.data.slice(0, 50));
          handleGenerate(`Analyze the uploaded ${file.name} dataset`, jsonString);
        },
        error: (err) => {
          setLoading({ status: 'error', message: `Error parsing CSV: ${err.message}` });
        }
      });
    } else if (file.name.match(/\.(xlsx|xls)$/)) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const parsedData = XLSX.utils.sheet_to_json(ws);

          setRawData(parsedData);

          const snippet = parsedData.slice(0, 50);
          handleGenerate(`Analyze the uploaded ${file.name} Excel file`, JSON.stringify(snippet));
        } catch (err) {
          setLoading({ status: 'error', message: 'Error parsing Excel file' });
        }
      };
      reader.readAsBinaryString(file);
    } else {
      setLoading({ status: 'error', message: 'Unsupported file format. Please use CSV or Excel.' });
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Main Effect: Security & Filtering
  useEffect(() => {
    if (!baseData || !user) return;

    // 1. Secure Data (RLS & CLS)
    let securedRows = rawData;
    let currentRlsLabel = '';

    if (rawData.length > 0) {
      const rlsResult = applyRoleBasedSecurity(rawData, user.role);
      securedRows = rlsResult.data;
      currentRlsLabel = rlsResult.filterLabel || '';
    } else if (user.role !== 'Admin') {
      currentRlsLabel = 'Simulated View';
    }
    setRlsLabel(currentRlsLabel);

    // 2. Cross-Filtering
    let finalRows = securedRows;
    if (activeFilter && securedRows.length > 0) {
      finalRows = securedRows.filter(row => String(row[activeFilter.column]) === String(activeFilter.value));
    }

    // 3. Aggregate Charts
    const newCharts = baseData.charts.map(chart => {
      if (rawData.length > 0) {
        // Real data: use aggregation with cross-filtering
        const dataForAggregation = (activeFilter && chart.id === activeFilter.sourceChartId)
          ? securedRows
          : finalRows;
        return aggregateChartData(dataForAggregation, chart);
      } else {
        // Mock data: apply RLS first, then cross-filtering
        let processedChart = applyMockDataRLS(chart, user.role);
        if (activeFilter) {
          processedChart = applyMockCrossFilter(
            processedChart,
            String(activeFilter.value),
            activeFilter.sourceChartId
          );
        }
        return processedChart;
      }
    });

    setDisplayData({
      ...baseData,
      charts: newCharts
    });

  }, [activeFilter, baseData, rawData, user]);

  const handleChartInteraction = (event: DrillDownEvent) => {
    if (user?.role === 'Viewer') return;

    if (event.interactionType === 'drilldown') {
      showDrillDownModal(event);
      return;
    }

    // Toggle filter if clicking the same element
    if (activeFilter && activeFilter.value === event.category && activeFilter.sourceChartId === event.chartId) {
      setActiveFilter(null);
      return;
    }

    if (rawData.length > 0) {
      // Real data: find the column for the clicked value
      const column = findColumnForValue(rawData, event.category);
      if (column) {
        setActiveFilter({
          column,
          value: event.category,
          sourceChartId: event.chartId
        });
      } else {
        showDrillDownModal(event);
      }
    } else {
      // Mock data: set filter directly using the category as the column
      // This enables cross-filtering on AI-generated dashboards
      setActiveFilter({
        column: 'category', // Virtual column name for mock data
        value: event.category,
        sourceChartId: event.chartId
      });
    }
  };

  const showDrillDownModal = (event: DrillDownEvent) => {
    if (!user) return;
    const chart = baseData?.charts.find(c => c.id === event.chartId);
    if (!chart) return;

    let sourceData = rawData;
    if (user.role !== 'Admin' && rawData.length > 0) {
      const rlsResult = applyRoleBasedSecurity(rawData, user.role);
      sourceData = rlsResult.data;
    }

    let drillData: any[] = [];

    if (sourceData.length > 0) {
      if (event.category === 'All') {
        drillData = sourceData.slice(0, 200);
      } else {
        const searchTerm = String(event.category).toLowerCase();
        drillData = sourceData.filter(row => {
          return Object.values(row).some(val =>
            String(val).toLowerCase() === searchTerm ||
            String(val).toLowerCase().includes(searchTerm)
          );
        });
      }
      if (drillData.length === 0 && event.category !== 'All') drillData = sourceData.slice(0, 50);
    } else {
      const mockCount = Math.floor(Math.random() * 8) + 5;
      for (let i = 0; i < mockCount; i++) {
        drillData.push({
          "Transaction ID": `TRX-${Math.floor(Math.random() * 10000)}`,
          "Category": event.category,
          "Metric": event.seriesKey || "Value",
          "Amount": (Math.random() * (event.value || 1000) / 5).toFixed(2),
          "Status": ["Completed", "Pending", "Failed"][Math.floor(Math.random() * 3)]
        });
      }
    }

    setDrillDownState({
      title: chart.title,
      category: event.category,
      data: drillData
    });
  };

  const handleExportJSON = () => {
    if (!displayData || user?.role === 'Viewer') return;
    const blob = new Blob([JSON.stringify(displayData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = async () => {
    if (!dashboardRef.current || isExporting || user?.role === 'Viewer') return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(dashboardRef.current, { scale: 2, backgroundColor: '#0f172a', useCORS: true, logging: false });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const width = pdf.internal.pageSize.getWidth();
      const height = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      pdf.save(`dashboard-report-${Date.now()}.pdf`);
    } catch (error) {
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  const RoleIcon = user ? {
    'Admin': ShieldAlert,
    'Manager': ShieldCheck,
    'Viewer': Users
  }[user.role] : Users;

  if (showIntro) {
    return <IntroPage onStart={() => setShowIntro(false)} theme={theme} setTheme={setTheme} />;
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} theme={theme} />;
  }

  // Render Canvas Page when on canvas view
  if (currentPage === 'canvas') {
    return (
      <CanvasPage
        theme={theme}
        setTheme={setTheme}
        availableCharts={displayData?.charts || []}
        availableKPIs={displayData?.kpis || []}
        rawData={rawData}
        onBack={() => setCurrentPage('dashboard')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-colors duration-700">
      <Sidebar
        history={history}
        currentId={currentHistoryId}
        onSelect={handleHistorySelect}
        onNew={handleNewDashboard}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        theme={theme}
      />

      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-30 ml-0 transition-all duration-300">
        <div className="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
              <Menu size={20} />
            </button>
            <div className={`bg-${theme}-500/10 p-2 rounded-lg hidden sm:block`}>
              <LayoutDashboard className={`text-${theme}-400`} size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white hidden sm:block">Data<span className={`text-${theme}-400`}>wiz</span></h1>
          </div>
          <div className="flex items-center gap-3">

            {/* User Profile */}
            <div className="flex items-center gap-3 bg-slate-800 rounded-full pl-3 pr-1 py-1 border border-slate-700">
              <div className="flex flex-col items-end mr-1">
                <span className="text-xs font-bold text-white leading-none">{user.username}</span>
                <span className={`text-[10px] text-${theme}-400 font-medium leading-none mt-0.5 uppercase`}>{user.role}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                <RoleIcon size={16} className="text-slate-300" />
              </div>
              <button onClick={handleLogout} className="p-1.5 hover:bg-slate-700 rounded-full text-slate-400 hover:text-rose-400 transition-colors" title="Logout">
                <LogOut size={14} />
              </button>
            </div>

            {displayData && (
              <>
                <div className="h-6 w-px bg-slate-800 mx-1 hidden sm:block"></div>
                <button
                  onClick={() => setCurrentPage('canvas')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all hidden sm:flex ${currentPage === 'canvas' ? `bg-${theme}-500/20 text-${theme}-300 border border-${theme}-500/30` : 'text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent'}`}
                  title="Open Canvas Editor"
                >
                  <LayoutGrid size={18} />
                  <span className="text-sm font-medium">Canvas</span>
                </button>
                <button onClick={handleExportJSON} disabled={user.role === 'Viewer'} className={`p-2 rounded-lg transition-all hidden sm:block ${user.role === 'Viewer' ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}><FileJson size={20} /></button>
                <button onClick={handleExportPDF} disabled={isExporting || user.role === 'Viewer'} className={`p-2 rounded-lg transition-all hidden sm:block ${isExporting || user.role === 'Viewer' ? 'text-slate-600 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>{isExporting ? <Loader2 size={20} className="animate-spin" /> : <FileText size={20} />}</button>
              </>
            )}
            <div className={`w-8 h-8 ml-2 bg-gradient-to-br from-${theme}-500 to-purple-600 rounded-full flex items-center justify-center text-xs font-bold shadow-lg`}>AI</div>
          </div>
        </div>
      </header>

      <main className={`flex-1 flex flex-col p-4 md:p-8 max-w-[1600px] mx-auto w-full relative transition-all duration-300 ${sidebarOpen ? 'md:pl-72' : ''}`}>
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".csv,.xlsx,.xls" />

        {/* Global Loader only for Initial Load */}
        {!displayData && loading.status === 'loading' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm rounded-3xl">
            <Loader2 className={`w-12 h-12 text-${theme}-500 animate-spin mb-4`} />
            <h3 className="text-xl font-medium text-white animate-pulse">{loading.message}</h3>
          </div>
        )}

        {/* Landing Page */}
        {!displayData && loading.status !== 'loading' ? (
          <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full text-center">
            <div className="mb-8 relative"><Sparkles className={`w-12 h-12 text-${theme}-400 mx-auto`} /></div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">What would you like to <span className={`text-${theme}-400`}>visualize</span>?</h2>
            <div className="w-full relative group mb-6">
              <div className="flex items-center bg-slate-900 rounded-xl border border-slate-700 shadow-2xl overflow-hidden">
                <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleGenerate(prompt)} placeholder="e.g. Sales performance for Q3 2024..." className="w-full bg-transparent border-none px-6 py-5 text-lg text-white focus:outline-none" />
                <div className="flex items-center pr-2 gap-2">
                  <button onClick={() => fileInputRef.current?.click()} className="p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"><UploadCloud size={20} /></button>
                  <div className="h-8 w-px bg-slate-800"></div>
                  <button onClick={() => handleGenerate(prompt)} className={`px-6 py-3 bg-${theme}-600 hover:bg-${theme}-500 text-white rounded-lg font-medium`}>Generate</button>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {SUGGESTIONS.map((s) => (<button key={s} onClick={() => { setPrompt(s); handleGenerate(s); }} className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-full text-sm text-slate-300">{s}</button>))}
            </div>
          </div>
        ) : displayData && (
          // Dashboard View
          <div ref={dashboardRef} className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700 bg-slate-950 p-4 rounded-xl pb-32">

            {/* RLS Banner */}
            {user.role !== 'Admin' && (
              <div className="mb-6 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400 text-sm">
                  <Shield size={16} />
                  <span className="font-semibold">Security Context Active:</span>
                  <span>Role: <b className="text-white">{user.role}</b></span>
                  {rlsLabel && <span className="bg-amber-500/20 px-2 py-0.5 rounded text-xs">{rlsLabel}</span>}
                  {user.role === 'Viewer' && <span className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded text-xs border border-rose-500/20 flex items-center gap-1"><ShieldAlert size={10} /> Sensitive Data Redacted</span>}
                </div>
              </div>
            )}

            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{displayData.title}</h2>
                <p className="text-slate-400 max-w-3xl">{displayData.description}</p>
                {activeFilter && (
                  <div className="mt-4 flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Filter:</span>
                    <div className={`flex items-center gap-2 bg-${theme}-500/20 border border-${theme}-500/30 px-3 py-1 rounded-full text-${theme}-300 text-sm`}>
                      <Filter size={14} />
                      <span>{activeFilter.column}: <b>{activeFilter.value}</b></span>
                      <button onClick={() => setActiveFilter(null)} className="ml-1 hover:text-white"><X size={14} /></button>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700"><FileSpreadsheet size={16} /><span>Upload Data</span></button>
                <button onClick={handleNewDashboard} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700"><RefreshCcw size={16} /><span>New</span></button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {displayData.kpis.map(kpi => (<KPICard key={kpi.id} kpi={kpi} />))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {displayData.charts.map((chart, index) => (
                <div key={chart.id} className={`${chart.type === 'area' || chart.type === 'combo' ? 'lg:col-span-2' : ''}`}>
                  <ChartWidget
                    config={chart}
                    onExpand={setExpandedChart}
                    onDrillDown={handleChartInteraction}
                    selectedCategory={activeFilter?.sourceChartId === chart.id ? String(activeFilter.value) : undefined}
                    userRole={user.role}
                    theme={theme}
                  />
                </div>
              ))}
            </div>

            <ChatPanel
              messages={chatHistory}
              onSendMessage={handleChatSubmit}
              loading={loading.status === 'loading'}
              theme={theme}
            />
          </div>
        )}

        {expandedChart && (
          <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-8" data-html2canvas-ignore="true">
            <div className="bg-slate-900 w-full max-w-6xl h-[80vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="flex justify-between items-center p-6 border-b border-slate-800">
                <div><h3 className="text-xl font-bold text-white">{expandedChart.title}</h3></div>
                <button onClick={() => setExpandedChart(null)} className="p-2 bg-slate-800 rounded-lg text-slate-400"><X size={24} /></button>
              </div>
              <div className="flex-1 p-6 min-h-0">
                <ChartWidget config={expandedChart} onExpand={() => { }} onDrillDown={handleChartInteraction} userRole={user.role} theme={theme} />
              </div>
            </div>
          </div>
        )}

        {drillDownState && (
          <DrillDownModal title={drillDownState.title} category={drillDownState.category} data={drillDownState.data} onClose={() => setDrillDownState(null)} />
        )}
      </main>

      {/* Feedback Widget - Always visible */}
      <FeedbackWidget theme={theme} />
    </div>
  );
}
