import React, { useState, useRef } from 'react';
import { ChartConfig, KPI, CanvasItem, CanvasState, AppTheme, ChartType, BuilderConfig, DrillDownEvent } from '../types';
import { CanvasChartItem } from './CanvasChartItem';
import { CanvasBuilderItem } from './CanvasBuilderItem';
import { DrillDownModal } from './DrillDownModal';
import {
    LayoutGrid,
    Plus,
    Trash2,
    Grid3X3,
    BarChart3,
    LineChart,
    PieChart,
    AreaChart,
    TrendingUp,
    ArrowLeft,
    Download,
    Upload,
    Layers,
    Palette,
    Check,
    PaintBucket,
    Database,
    PlusSquare
} from 'lucide-react';

interface CanvasPageProps {
    theme: AppTheme;
    availableCharts: ChartConfig[];
    availableKPIs: KPI[];
    onBack: () => void;
    setTheme?: (theme: AppTheme) => void;
    rawData?: any[];
}

const THEME_COLORS: Record<AppTheme, string> = {
    indigo: 'bg-indigo-500',
    emerald: 'bg-emerald-500',
    violet: 'bg-violet-500',
    rose: 'bg-rose-500',
    amber: 'bg-amber-500',
    cyan: 'bg-cyan-500',
};

// Sample chart templates for the palette
const CHART_TEMPLATES: { type: ChartType; icon: React.ReactNode; label: string }[] = [
    { type: ChartType.BAR, icon: <BarChart3 size={20} />, label: 'Bar Chart' },
    { type: ChartType.LINE, icon: <LineChart size={20} />, label: 'Line Chart' },
    { type: ChartType.AREA, icon: <AreaChart size={20} />, label: 'Area Chart' },
    { type: ChartType.PIE, icon: <PieChart size={20} />, label: 'Pie Chart' },
    { type: ChartType.COMBO, icon: <TrendingUp size={20} />, label: 'Combo Chart' },
];

export const CanvasPage: React.FC<CanvasPageProps> = ({
    theme,
    availableCharts,
    availableKPIs,
    onBack,
    setTheme,
    rawData = []
}) => {
    const [canvasState, setCanvasState] = useState<CanvasState>({
        items: [],
        gridSize: 20,
        snapToGrid: true
    });
    const [showPalette, setShowPalette] = useState(true);
    const [advancedMode, setAdvancedMode] = useState(false);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const canvasRef = useRef<HTMLDivElement>(null);
    const [draggedChart, setDraggedChart] = useState<ChartConfig | null>(null);
    const [draggedKPI, setDraggedKPI] = useState<KPI | null>(null);
    const [drillDownState, setDrillDownState] = useState<{ title: string, category: string, data: any[] } | null>(null);

    const handleChartInteraction = (event: DrillDownEvent) => {
        let sourceData = rawData || [];
        let drillData: any[] = [];

        if (sourceData.length === 0) {
            // Mock data if no raw data available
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
        } else {
            if (event.category === 'All') {
                drillData = sourceData.slice(0, 200);
            } else {
                const searchTerm = String(event.category).toLowerCase();
                drillData = sourceData.filter((row: any) => {
                    return Object.values(row).some((val: any) =>
                        String(val).toLowerCase() === searchTerm ||
                        String(val).toLowerCase().includes(searchTerm)
                    );
                });
            }
            if (drillData.length === 0 && event.category !== 'All') {
                drillData = sourceData.slice(0, 50);
            }
        }

        setDrillDownState({
            title: 'Drill Down Analysis',
            category: event.category,
            data: drillData
        });
    };

    const handleDragStart = (e: React.DragEvent, chart: ChartConfig) => {
        setDraggedChart(chart);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleKPIDragStart = (e: React.DragEvent, kpi: KPI) => {
        setDraggedKPI(kpi);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleColumnDragStart = (e: React.DragEvent, column: string) => {
        e.dataTransfer.setData('column', column);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();

        if (!canvasRef.current) return;

        const rect = canvasRef.current.getBoundingClientRect();
        let x = e.clientX - rect.left + canvasRef.current.scrollLeft;
        let y = e.clientY - rect.top + canvasRef.current.scrollTop;

        // Snap to grid
        if (canvasState.snapToGrid) {
            x = Math.round(x / canvasState.gridSize) * canvasState.gridSize;
            y = Math.round(y / canvasState.gridSize) * canvasState.gridSize;
        }

        if (draggedChart) {
            const newItem: CanvasItem = {
                id: `canvas-item-${Date.now()}`,
                type: 'chart',
                chartConfig: draggedChart,
                position: { x, y },
                size: { width: 450, height: 380 }
            };

            setCanvasState(prev => ({
                ...prev,
                items: [...prev.items, newItem]
            }));
            setDraggedChart(null);
        }

        if (draggedKPI) {
            const newItem: CanvasItem = {
                id: `canvas-item-${Date.now()}`,
                type: 'kpi',
                kpiConfig: draggedKPI,
                position: { x, y },
                size: { width: 280, height: 140 }
            };

            setCanvasState(prev => ({
                ...prev,
                items: [...prev.items, newItem]
            }));
            setDraggedKPI(null);
        }

        // Handle Column Drop (create new builder)
        const column = e.dataTransfer.getData('column');
        if (column && advancedMode) {
            const newItem: CanvasItem = {
                id: `canvas-builder-${Date.now()}`,
                type: 'builder',
                builderConfig: {
                    xAxisColumn: column, // Assume it's X-axis by default if dropped on blank canvas
                    yAxisColumns: [],
                    chartType: ChartType.BAR
                },
                position: { x, y },
                size: { width: 500, height: 400 }
            };
            setCanvasState(prev => ({ ...prev, items: [...prev.items, newItem] }));
        }
    };

    const handlePositionChange = (id: string, x: number, y: number) => {
        setCanvasState(prev => ({
            ...prev,
            items: prev.items.map(item =>
                item.id === id ? { ...item, position: { x, y } } : item
            )
        }));
    };

    const handleSizeChange = (id: string, width: number, height: number) => {
        setCanvasState(prev => ({
            ...prev,
            items: prev.items.map(item =>
                item.id === id ? { ...item, size: { width, height } } : item
            )
        }));
    };

    const handleRemoveItem = (id: string) => {
        setCanvasState(prev => ({
            ...prev,
            items: prev.items.filter(item => item.id !== id)
        }));
    };

    const handleBuilderUpdate = (id: string, config: BuilderConfig) => {
        setCanvasState(prev => ({
            ...prev,
            items: prev.items.map(item =>
                item.id === id ? { ...item, builderConfig: config } : item
            )
        }));
    };

    const handleClearCanvas = () => {
        setCanvasState(prev => ({ ...prev, items: [] }));
    };

    const handleAddEmptyBuilder = () => {
        const newItem: CanvasItem = {
            id: `canvas-builder-${Date.now()}`,
            type: 'builder',
            builderConfig: {
                xAxisColumn: null,
                yAxisColumns: [],
                chartType: ChartType.BAR
            },
            position: { x: 100, y: 100 },
            size: { width: 500, height: 400 }
        };
        setCanvasState(prev => ({ ...prev, items: [...prev.items, newItem] }));
    };

    const toggleSnapToGrid = () => {
        setCanvasState(prev => ({ ...prev, snapToGrid: !prev.snapToGrid }));
    };

    const handleExportCanvas = () => {
        const dataStr = JSON.stringify(canvasState, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `canvas-layout-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
            {/* Header */}
            <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
                <div className="px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                        >
                            <ArrowLeft size={20} />
                            <span className="text-sm font-medium hidden sm:inline">Back to Dashboard</span>
                        </button>

                        <div className="h-6 w-px bg-slate-700" />

                        <div className="flex items-center gap-2">
                            <div className={`p-2 rounded-lg bg-${theme}-500/10`}>
                                <LayoutGrid size={20} className={`text-${theme}-400`} />
                            </div>
                            <h1 className="text-lg font-bold text-white">Canvas <span className={`text-${theme}-400`}>Editor</span></h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Snap to Grid Toggle */}
                        <button
                            onClick={toggleSnapToGrid}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors text-sm ${canvasState.snapToGrid
                                ? `bg-${theme}-500/20 border-${theme}-500/30 text-${theme}-300`
                                : 'bg-slate-800 border-slate-700 text-slate-400'
                                }`}
                        >
                            <Grid3X3 size={16} />
                            <span className="hidden sm:inline">Snap</span>
                        </button>

                        {/* Toggle Components Palette */}
                        <button
                            onClick={() => setShowPalette(!showPalette)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors text-sm ${showPalette
                                ? `bg-${theme}-500/20 border-${theme}-500/30 text-${theme}-300`
                                : 'bg-slate-800 border-slate-700 text-slate-400'
                                }`}
                        >
                            <Layers size={16} />
                            <span className="hidden sm:inline">Components</span>
                        </button>

                        {/* Color Palette */}
                        <div className="relative">
                            <button
                                onClick={() => setShowColorPicker(!showColorPicker)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors text-sm ${showColorPicker
                                    ? `bg-${theme}-500/20 border-${theme}-500/30 text-${theme}-300`
                                    : 'bg-slate-800 border-slate-700 text-slate-400'
                                    }`}
                            >
                                <Palette size={16} />
                                <span className="hidden sm:inline">Colors</span>
                            </button>

                            {/* Color Picker Dropdown */}
                            {showColorPicker && (
                                <div className="absolute top-full mt-2 right-0 bg-slate-900 border border-slate-700 rounded-xl shadow-xl p-3 w-48 z-50 animate-in fade-in slide-in-from-top-2">
                                    <div className="text-xs font-semibold text-slate-400 mb-2 px-1">Theme Colors</div>
                                    <div className="grid grid-cols-3 gap-2">
                                        {(Object.keys(THEME_COLORS) as AppTheme[]).map((t) => (
                                            <button
                                                key={t}
                                                onClick={() => {
                                                    if (setTheme) setTheme(t);
                                                    setShowColorPicker(false);
                                                }}
                                                className={`w-10 h-10 rounded-full ${THEME_COLORS[t]} hover:scale-110 transition-transform flex items-center justify-center ring-2 ring-offset-2 ring-offset-slate-900 ${theme === t ? 'ring-white' : 'ring-transparent'
                                                    }`}
                                                title={t.charAt(0).toUpperCase() + t.slice(1)}
                                            >
                                                {theme === t && <Check size={14} className="text-white drop-shadow-md" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="h-6 w-px bg-slate-700" />

                        {/* Export */}
                        <button
                            onClick={handleExportCanvas}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors text-sm"
                        >
                            <Download size={16} />
                            <span className="hidden sm:inline">Export</span>
                        </button>

                        {/* Clear */}
                        <button
                            onClick={handleClearCanvas}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors text-sm"
                        >
                            <Trash2 size={16} />
                            <span className="hidden sm:inline">Clear</span>
                        </button>

                        {/* Advanced Mode Toggle */}
                        <div className="h-6 w-px bg-slate-700" />

                        <button
                            onClick={() => setAdvancedMode(!advancedMode)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors text-sm ${advancedMode
                                ? `bg-purple-500/20 border-purple-500/30 text-purple-300`
                                : 'bg-slate-800 border-slate-700 text-slate-400'
                                }`}
                        >
                            <Database size={16} />
                            <span className="hidden sm:inline">Advanced</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* Chart Palette Sidebar */}
                {showPalette && (
                    <aside className="w-72 border-r border-slate-800 bg-slate-900/50 flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-slate-800">
                            <h2 className="text-sm font-semibold text-slate-300 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    {advancedMode ? <Database size={16} className="text-purple-400" /> : <Plus size={16} className={`text-${theme}-400`} />}
                                    {advancedMode ? 'Data Fields' : 'Available Charts'}
                                </div>
                                {advancedMode && (
                                    <button onClick={handleAddEmptyBuilder} title="Add Empty Plot" className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white">
                                        <PlusSquare size={16} />
                                    </button>
                                )}
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">{advancedMode ? 'Drag columns to plot details' : 'Drag charts onto the canvas'}</p>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {advancedMode ? (
                                <>
                                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Table Columns</div>
                                    <div className="space-y-2">
                                        {rawData.length > 0 ? Object.keys(rawData[0]).map((col) => (
                                            <div
                                                key={col}
                                                draggable
                                                onDragStart={(e) => handleColumnDragStart(e, col)}
                                                className={`p-2 bg-slate-800 border border-slate-700 rounded-md cursor-grab hover:border-purple-500/50 hover:bg-slate-750 transition-all flex items-center gap-2 text-sm text-slate-300 active:cursor-grabbing`}
                                            >
                                                <div className="p-1 rounded bg-slate-700/50 text-slate-500">
                                                    <LayoutGrid size={12} />
                                                </div>
                                                {col}
                                            </div>
                                        )) : (
                                            <div className="text-center py-8 text-slate-500 text-xs">
                                                No raw data available.<br />Upload a file to use Builder.
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <>
                                    {availableCharts.length > 0 ? (
                                        <>
                                            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Charts</div>
                                            {availableCharts.map((chart) => (
                                                <div
                                                    key={chart.id}
                                                    draggable
                                                    onDragStart={(e) => handleDragStart(e, chart)}
                                                    className={`p-3 bg-slate-800 border border-slate-700 rounded-lg cursor-grab hover:border-${theme}-500/50 hover:bg-slate-750 transition-all group active:cursor-grabbing`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg bg-${theme}-500/10 text-${theme}-400`}>
                                                            {chart.type === 'bar' && <BarChart3 size={18} />}
                                                            {chart.type === 'line' && <LineChart size={18} />}
                                                            {chart.type === 'area' && <AreaChart size={18} />}
                                                            {chart.type === 'pie' && <PieChart size={18} />}
                                                            {chart.type === 'combo' && <TrendingUp size={18} />}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="text-sm font-medium text-white truncate">{chart.title}</h4>
                                                            <p className="text-xs text-slate-500 truncate">{chart.type.toUpperCase()}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </>
                                    ) : (
                                        <div className="text-center py-8 text-slate-500">
                                            <BarChart3 size={32} className="mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">No charts available</p>
                                            <p className="text-xs mt-1">Generate a dashboard first</p>
                                        </div>
                                    )}

                                    {availableKPIs.length > 0 && (
                                        <>
                                            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mt-6 mb-2">KPIs</div>
                                            {availableKPIs.map((kpi) => (
                                                <div
                                                    key={kpi.id}
                                                    draggable
                                                    onDragStart={(e) => handleKPIDragStart(e, kpi)}
                                                    className={`p-3 bg-slate-800 border border-slate-700 rounded-lg cursor-grab hover:border-${theme}-500/50 transition-all active:cursor-grabbing`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg bg-emerald-500/10 text-emerald-400`}>
                                                            <TrendingUp size={18} />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="text-sm font-medium text-white truncate">{kpi.label}</h4>
                                                            <p className="text-xs text-slate-500">{kpi.value}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </aside>
                )}

                {/* Canvas Area */}
                <main
                    ref={canvasRef}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className="flex-1 overflow-auto relative"
                    style={{
                        backgroundImage: canvasState.snapToGrid
                            ? `radial-gradient(circle, rgba(100,116,139,0.15) 1px, transparent 1px)`
                            : 'none',
                        backgroundSize: `${canvasState.gridSize}px ${canvasState.gridSize}px`
                    }}
                >
                    {/* Canvas workspace - larger than viewport for scrolling */}
                    <div
                        className="relative min-w-[3000px] min-h-[2000px]"
                        style={{
                            background: '#ffffff'
                        }}
                    >
                        {/* Items Count Badge */}
                        <div className="fixed bottom-4 right-4 z-30 bg-slate-800/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-slate-700 text-xs text-slate-400">
                            {canvasState.items.length} item{canvasState.items.length !== 1 ? 's' : ''} on canvas
                        </div>

                        {/* Empty State */}
                        {canvasState.items.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="text-center max-w-md px-8">
                                    <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-${theme}-500/10 flex items-center justify-center`}>
                                        <LayoutGrid size={40} className={`text-${theme}-400`} />
                                    </div>
                                    <h3 className="text-xl font-semibold text-white mb-2">Your Canvas is Empty</h3>
                                    <p className="text-slate-400 text-sm">
                                        Drag charts from the palette on the left to start building your custom dashboard layout.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Canvas Items */}
                        {canvasState.items.map((item) => (
                            item.type === 'builder' ? (
                                <CanvasChartItem // Wrapper for positioning/resizing
                                    key={item.id}
                                    item={item}
                                    theme={theme}
                                    onPositionChange={handlePositionChange}
                                    onSizeChange={handleSizeChange}
                                    onRemove={handleRemoveItem}
                                    snapToGrid={canvasState.snapToGrid}
                                    gridSize={canvasState.gridSize}
                                >
                                    <CanvasBuilderItem
                                        item={item}
                                        theme={theme}
                                        rawData={rawData}
                                        onUpdate={handleBuilderUpdate}
                                        onRemove={handleRemoveItem}
                                        onPositionChange={handlePositionChange}
                                        onSizeChange={handleSizeChange}
                                        onDrillDown={handleChartInteraction}
                                    />
                                </CanvasChartItem>
                            ) : (
                                <CanvasChartItem
                                    key={item.id}
                                    item={item}
                                    theme={theme}
                                    onPositionChange={handlePositionChange}
                                    onSizeChange={handleSizeChange}
                                    onRemove={handleRemoveItem}
                                    snapToGrid={canvasState.snapToGrid}
                                    gridSize={canvasState.gridSize}
                                    onDrillDown={handleChartInteraction}
                                />
                            )
                        ))}
                    </div>
                </main>
            </div>
            {drillDownState && (
                <DrillDownModal
                    title={drillDownState.title}
                    category={drillDownState.category}
                    data={drillDownState.data}
                    onClose={() => setDrillDownState(null)}
                />
            )}
        </div>
    );
};
