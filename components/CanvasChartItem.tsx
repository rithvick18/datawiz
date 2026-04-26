import React, { useState, useRef, useEffect } from 'react';
import { ChartConfig, KPI, CanvasItem, AppTheme, DrillDownEvent } from '../types';
import { ChartWidget } from './ChartWidget';
import { KPICard } from './KPICard';
import { Move, X, GripVertical } from 'lucide-react';

interface CanvasChartItemProps {
    item: CanvasItem;
    theme: AppTheme;
    onPositionChange: (id: string, x: number, y: number) => void;
    onSizeChange: (id: string, width: number, height: number) => void;
    onRemove: (id: string) => void;
    snapToGrid: boolean;
    gridSize: number;
    children?: React.ReactNode;
    onDrillDown?: (event: DrillDownEvent) => void;
}

export const CanvasChartItem: React.FC<CanvasChartItemProps> = ({
    item,
    theme,
    onPositionChange,
    onSizeChange,
    onRemove,
    snapToGrid,
    gridSize,
    children,
    onDrillDown
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
    const itemRef = useRef<HTMLDivElement>(null);

    const snapValue = (value: number) => {
        if (!snapToGrid) return value;
        return Math.round(value / gridSize) * gridSize;
    };

    // Drag handlers
    const handleDragStart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
        const rect = itemRef.current?.getBoundingClientRect();
        if (rect) {
            setDragOffset({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            });
        }
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (isDragging && itemRef.current) {
            const parent = itemRef.current.parentElement;
            if (parent) {
                const parentRect = parent.getBoundingClientRect();
                let newX = e.clientX - parentRect.left - dragOffset.x + parent.scrollLeft;
                let newY = e.clientY - parentRect.top - dragOffset.y + parent.scrollTop;

                newX = Math.max(0, snapValue(newX));
                newY = Math.max(0, snapValue(newY));

                onPositionChange(item.id, newX, newY);
            }
        }

        if (isResizing) {
            const deltaX = e.clientX - resizeStart.x;
            const deltaY = e.clientY - resizeStart.y;

            let newWidth = Math.max(200, resizeStart.width + deltaX);
            let newHeight = Math.max(150, resizeStart.height + deltaY);

            newWidth = snapValue(newWidth);
            newHeight = snapValue(newHeight);

            onSizeChange(item.id, newWidth, newHeight);
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setIsResizing(false);
    };

    useEffect(() => {
        if (isDragging || isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            return () => {
                window.removeEventListener('mousemove', handleMouseMove);
                window.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, isResizing, dragOffset, resizeStart]);

    // Resize handlers
    const handleResizeStart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsResizing(true);
        setResizeStart({
            x: e.clientX,
            y: e.clientY,
            width: item.size.width,
            height: item.size.height
        });
    };

    return (
        <div
            ref={itemRef}
            className={`absolute group transition-shadow duration-200 ${isDragging ? 'z-50 shadow-2xl' : 'z-10'} ${isResizing ? 'z-50' : ''}`}
            style={{
                left: item.position.x,
                top: item.position.y,
                width: item.size.width,
                height: item.size.height
            }}
        >
            {/* Container with border */}
            <div className={`w-full h-full bg-slate-900 rounded-xl border-2 ${isDragging || isResizing ? `border-${theme}-500 shadow-lg shadow-${theme}-500/20` : 'border-slate-700 hover:border-slate-600'} overflow-hidden flex flex-col transition-colors duration-200`}>

                {/* Drag Handle Header */}
                <div
                    onMouseDown={handleDragStart}
                    className={`flex items-center justify-between px-3 py-2 bg-slate-800/80 border-b border-slate-700 cursor-move select-none`}
                >
                    <div className="flex items-center gap-2 text-slate-400">
                        <GripVertical size={16} className="text-slate-500" />
                        <span className="text-xs font-medium truncate">
                            {item.type === 'chart' ? item.chartConfig?.title : item.kpiConfig?.label}
                        </span>
                    </div>

                    <button
                        onClick={() => onRemove(item.id)}
                        className="p-1 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded transition-colors opacity-0 group-hover:opacity-100"
                    >
                        <X size={14} />
                    </button>
                </div>

                {/* Chart Content */}
                <div className="flex-1 p-3 min-h-0 overflow-hidden">
                    {children ? children : (
                        <>
                            {item.type === 'chart' && item.chartConfig && (
                                <div className="w-full h-full">
                                    <ChartWidget
                                        config={item.chartConfig}
                                        onExpand={() => { }}
                                        theme={theme}
                                        onDrillDown={onDrillDown}
                                    />
                                </div>
                            )}
                            {item.type === 'kpi' && item.kpiConfig && (
                                <div className="h-full flex items-center justify-center">
                                    <KPICard kpi={item.kpiConfig} />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Resize Handle */}
            <div
                onMouseDown={handleResizeStart}
                className={`absolute bottom-0 right-0 w-6 h-6 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity`}
            >
                <div className={`absolute bottom-1 right-1 w-3 h-3 rounded-sm bg-${theme}-500 rotate-45 transform translate-x-1/2 translate-y-1/2`} />
                <svg className="absolute bottom-0 right-0" width="12" height="12" viewBox="0 0 12 12">
                    <path d="M11 11L1 11L11 1Z" fill="transparent" />
                    <path d="M11 6V11H6" stroke={`rgb(var(--color-${theme}-400))`} strokeWidth="2" strokeLinecap="round" fill="none" className="text-slate-400" style={{ stroke: 'currentColor' }} />
                    <path d="M11 2V11H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" className="text-slate-500" />
                </svg>
            </div>
        </div>
    );
};
