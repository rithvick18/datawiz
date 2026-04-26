export enum ChartType {
  BAR = 'bar',
  LINE = 'line',
  AREA = 'area',
  PIE = 'pie',
  COMBO = 'combo'
}

export type UserRole = 'Admin' | 'Manager' | 'Viewer';
export type AppTheme = 'indigo' | 'emerald' | 'violet' | 'rose' | 'amber' | 'cyan';

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
  name: string;
}

export interface DashboardHistoryItem {
  id: string;
  timestamp: number;
  prompt: string;
  data: DashboardData;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface MetricData {
  key: string;
  value: number;
}

export interface DataPoint {
  name: string; // X-axis label (e.g., "Jan", "Q1", "Product A")
  metrics: MetricData[];
}

export interface ChartSeries {
  key: string;
  name: string;
  color: string;
  type?: 'bar' | 'line' | 'area'; // For combo charts
}

export interface ChartConfig {
  id: string;
  type: ChartType;
  title: string;
  description: string;
  xAxisKey: string; // Usually 'name'
  series: ChartSeries[];
  data: DataPoint[];
}

export interface KPI {
  id: string;
  label: string;
  value: string | number;
  change: number; // Percentage
  changeLabel: string; // e.g., "vs last month"
}

export interface DashboardData {
  title: string;
  description: string;
  chatResponse?: string; // Conversational response from the AI
  kpis: KPI[];
  charts: ChartConfig[];
}

export interface LoadingState {
  status: 'idle' | 'loading' | 'success' | 'error';
  message?: string;
}

export interface DrillDownEvent {
  chartId: string;
  category: string; // The X-axis value (e.g., "North")
  seriesKey?: string; // The specific series key if applicable
  value?: number;
  interactionType?: 'selection' | 'drilldown';
}

export interface FilterState {
  column: string;
  value: string | number;
  sourceChartId: string;
}

// Canvas Types for Drag & Drop
export interface BuilderConfig {
  xAxisColumn: string | null;
  yAxisColumns: string[];
  chartType: ChartType;
}

export interface CanvasItem {
  id: string;
  type: 'chart' | 'kpi' | 'builder';
  chartConfig?: ChartConfig;
  kpiConfig?: KPI;
  builderConfig?: BuilderConfig;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

export interface CanvasState {
  items: CanvasItem[];
  gridSize: number;
  snapToGrid: boolean;
}
