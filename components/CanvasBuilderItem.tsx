import React, { useMemo } from 'react';
import { BuilderConfig, ChartType, CanvasItem, AppTheme, ChartConfig, ChartSeries, DataPoint, DrillDownEvent } from '../types';
import { ChartWidget } from './ChartWidget';
import { Settings, BarChart3, LineChart, PieChart, AreaChart, Trash2, X, AlertTriangle } from 'lucide-react';
import { prepareChartData, recommendChartTypes, analyzeColumn } from '../utils/chartUtils';

interface CanvasBuilderItemProps {
    item: CanvasItem;
    theme: AppTheme;
    rawData: any[];
    onUpdate: (id: string, config: BuilderConfig) => void;
    onRemove: (id: string) => void;
    onPositionChange: (id: string, x: number, y: number) => void;
    onSizeChange: (id: string, width: number, height: number) => void;
    onDrillDown?: (event: DrillDownEvent) => void;
}

export const CanvasBuilderItem: React.FC<CanvasBuilderItemProps> = ({
    item,
    theme,
    rawData,
    onUpdate,
    onRemove,
    onDrillDown,
}) => {
    if (!item.builderConfig) return null;

    const { xAxisColumn, yAxisColumns, chartType } = item.builderConfig;

    const handleDrop = (e: React.DragEvent, zone: 'x' | 'y') => {
        e.preventDefault();
        e.stopPropagation();
        const column = e.dataTransfer.getData('column');
        if (!column) return;

        if (zone === 'x') {
            onUpdate(item.id, { ...item.builderConfig!, xAxisColumn: column });
        } else {
            // Prevent duplicates in Y-axis
            if (!yAxisColumns.includes(column)) {
                onUpdate(item.id, { ...item.builderConfig!, yAxisColumns: [...yAxisColumns, column] });
            }
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault(); // Essential to allow dropping
        e.dataTransfer.dropEffect = 'copy';
    };

    const removeYColumn = (col: string) => {
        onUpdate(item.id, { ...item.builderConfig!, yAxisColumns: yAxisColumns.filter(c => c !== col) });
    };

    const setType = (type: ChartType) => {
        onUpdate(item.id, { ...item.builderConfig!, chartType: type });
    };

    // --- Robust Dynamic Chart Generation Logic ---
    const { previewConfig, warnings, recommendation } = useMemo(() => {
        // Early return if missing required config
        if (!rawData || rawData.length === 0) {
            return {
                previewConfig: null,
                warnings: ['No data available'],
                recommendation: null,
            };
        }

        if (!xAxisColumn) {
            return {
                previewConfig: null,
                warnings: ['Configure X-axis'],
                recommendation: null,
            };
        }

        if (yAxisColumns.length === 0) {
            return {
                previewConfig: null,
                warnings: ['Configure Y-axis'],
                recommendation: null,
            };
        }

        // Prepare chart data using robust utilities
        const prepared = prepareChartData(rawData, xAxisColumn, yAxisColumns, chartType);

        // Get chart type recommendations
        const xAnalysis = analyzeColumn(rawData, xAxisColumn);
        const yAnalyses = yAxisColumns.map(col => analyzeColumn(rawData, col));
        const recommendations = recommendChartTypes(xAnalysis, yAnalyses, rawData.length);
        const topRecommendation = recommendations[0];

        // If no data after aggregation, return null
        if (prepared.data.length === 0) {
            return {
                previewConfig: null,
                warnings: prepared.warnings.length > 0 ? prepared.warnings : ['No data for this combination'],
                recommendation: topRecommendation,
            };
        }

        // Build the chart config
        const config: ChartConfig = {
            id: item.id,
            title: prepared.title,
            description: prepared.description,
            type: chartType,
            xAxisKey: prepared.xAxisKey,
            data: prepared.data,
            series: prepared.series,
        };

        return {
            previewConfig: config,
            warnings: prepared.warnings,
            recommendation: topRecommendation,
        };
    }, [rawData, xAxisColumn, yAxisColumns, chartType, item.id]);

    return (
        <div className="w-full h-full flex flex-col bg-slate-900 overflow-hidden">
            {/* Header */}
            <div className="h-10 border-b border-slate-700 flex items-center justify-between px-3 bg-slate-800">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-300">Chart Builder</span>
                    <div className="h-4 w-px bg-slate-600" />
                    <div className="flex bg-slate-700/50 rounded-lg p-0.5">
                        <button onClick={() => setType(ChartType.BAR)} className={`p-1 rounded ${chartType === 'bar' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}><BarChart3 size={14} /></button>
                        <button onClick={() => setType(ChartType.LINE)} className={`p-1 rounded ${chartType === 'line' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}><LineChart size={14} /></button>
                        <button onClick={() => setType(ChartType.AREA)} className={`p-1 rounded ${chartType === 'area' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}><AreaChart size={14} /></button>
                        <button onClick={() => setType(ChartType.PIE)} className={`p-1 rounded ${chartType === 'pie' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}><PieChart size={14} /></button>
                    </div>
                </div>
                <button onClick={() => onRemove(item.id)} className="text-slate-500 hover:text-red-400"><Trash2 size={14} /></button>
            </div>

            {/* Content */}
            <div className="flex-1 flex min-h-0 relative">
                {/* Show drop zones only when axes are not fully configured */}
                {(!xAxisColumn || yAxisColumns.length === 0) ? (
                    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col p-4">
                        {/* X-Axis Zone */}
                        <div
                            className={`mb-2 p-2 pointer-events-auto transition-all ${xAxisColumn ? 'opacity-100' : 'opacity-100'}`}
                            style={{ height: xAxisColumn ? '40px' : '15%' }}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, 'x')}
                        >
                            <div className={`h-full border-2 border-dashed rounded-lg flex items-center justify-center text-xs gap-2 ${xAxisColumn ? `border-${theme}-500/50 bg-${theme}-500/10 text-${theme}-300` : 'border-slate-700 bg-slate-800/50 text-slate-500'}`}>
                                {xAxisColumn ? (
                                    <><span>X-Axis: <b>{xAxisColumn}</b></span></>
                                ) : <span>Drag <b>Category</b> Column Here (X-Axis)</span>}
                            </div>
                        </div>

                        {/* Chart Area / Preview */}
                        <div className="flex-1 relative border border-slate-800 rounded-lg bg-slate-900/50 overflow-hidden">
                            {previewConfig ? (
                                <div className="w-full h-full p-2">
                                    <ChartWidget config={previewConfig} theme={theme} onExpand={() => { }} onDrillDown={onDrillDown} />
                                </div>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 text-xs text-center p-4 gap-2">
                                    <BarChart3 size={24} className="text-slate-600" />
                                    <span className="font-medium">
                                        {warnings.length > 0 ? warnings[0] : "Chart Preview"}
                                    </span>
                                    {recommendation && xAxisColumn && yAxisColumns.length > 0 && (
                                        <span className="text-[10px] text-slate-600">
                                            Tip: Try {recommendation.type.toUpperCase()} chart
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Y-Axis Zone */}
                        <div
                            className="mt-2 text-left pointer-events-auto"
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, 'y')}
                        >
                            <div className={`border-2 border-dashed rounded-lg p-2 min-h-[40px] flex flex-wrap gap-2 items-center ${yAxisColumns.length > 0 ? `border-${theme}-500/50 bg-${theme}-500/10` : 'border-slate-700 bg-slate-800/50'}`}>
                                {yAxisColumns.length === 0 && <span className="text-xs text-slate-500 w-full text-center">Drag <b>Value</b> Column Here (Y-Axis)</span>}
                                {yAxisColumns.map(col => (
                                    <span key={col} className={`text-xs px-2 py-1 rounded bg-${theme}-500 text-white flex items-center gap-1 shadow-sm`}>
                                        {col}
                                        <button onClick={() => removeYColumn(col)} className="hover:text-red-200"><X size={12} /></button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Clean view: Only show chart when both axes are configured */
                    <div className="absolute inset-0 flex flex-col">
                        {/* Warnings banner */}
                        {warnings.length > 0 && (
                            <div className="flex-shrink-0 px-3 py-1.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center gap-2 text-amber-400 text-[10px]">
                                <AlertTriangle size={12} />
                                <span className="truncate">{warnings[0]}</span>
                                {warnings.length > 1 && (
                                    <span className="text-amber-500/70">+{warnings.length - 1} more</span>
                                )}
                            </div>
                        )}

                        {/* Chart */}
                        <div className="flex-1 p-2 min-h-0">
                            {previewConfig ? (
                                <ChartWidget config={previewConfig} theme={theme} onExpand={() => { }} onDrillDown={onDrillDown} />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 text-xs text-center gap-2">
                                    <BarChart3 size={28} className="text-slate-600" />
                                    <span>No data for this combination</span>
                                    {recommendation && (
                                        <span className="text-[10px] text-slate-600 mt-1">
                                            Suggestion: Try {recommendation.type.toUpperCase()} chart
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
