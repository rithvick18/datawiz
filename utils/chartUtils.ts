/**
 * Chart Utilities - Robust chart generation logic
 * 
 * This module provides comprehensive utilities for analyzing data columns,
 * preparing chart data, and recommending optimal visualization types.
 */

import { ChartType, ChartConfig, ChartSeries, DataPoint } from '../types';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type ColumnType = 'numeric' | 'categorical' | 'date' | 'boolean' | 'unknown';
export type AggregationType = 'sum' | 'count' | 'avg' | 'min' | 'max' | 'countDistinct';

export interface ColumnAnalysis {
    name: string;
    type: ColumnType;
    nullCount: number;
    nullRatio: number;
    distinctCount: number;
    distinctRatio: number;
    sampleValues: any[];
    isNumeric: boolean;
    isCategorical: boolean;
    isDate: boolean;
    suggestedAggregation: AggregationType;
    min?: number;
    max?: number;
    avg?: number;
}

export interface DataQuality {
    totalRows: number;
    completeRows: number;
    nullRatio: number;
    duplicateRatio: number;
    hasOutliers: boolean;
    issues: string[];
}

export interface ChartRecommendation {
    type: ChartType;
    score: number;
    reason: string;
}

export interface PreparedChartData {
    data: DataPoint[];
    series: ChartSeries[];
    xAxisKey: string;
    title: string;
    description: string;
    warnings: string[];
}

// ============================================================================
// CONSTANTS
// ============================================================================

const CHART_COLORS = [
    '#6366f1', // Indigo
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#8b5cf6', // Violet
    '#06b6d4', // Cyan
    '#ec4899', // Pink
    '#14b8a6', // Teal
];

const CURRENCY_PATTERNS = /price|cost|amount|revenue|sales|income|profit|total|expense|budget|salary|wage|fee/i;
const DATE_PATTERNS = /date|time|year|month|day|created|updated|timestamp|period/i;
const QUANTITY_PATTERNS = /count|quantity|qty|num|number|units|items|orders/i;
const PERCENTAGE_PATTERNS = /rate|ratio|percent|percentage|pct|growth|change/i;

const MAX_CATEGORICAL_VALUES = 50;
const SAMPLE_SIZE = 100;
const MAX_CHART_ITEMS = 20;

// ============================================================================
// COLUMN ANALYSIS
// ============================================================================

/**
 * Analyze a single column to determine its type and characteristics
 */
export function analyzeColumn(data: any[], columnName: string): ColumnAnalysis {
    if (!data || data.length === 0) {
        return createEmptyAnalysis(columnName);
    }

    const sample = data.slice(0, Math.min(data.length, SAMPLE_SIZE));
    const values = sample.map(row => row[columnName]);

    // Count nulls
    const nullCount = values.filter(v => v === null || v === undefined || v === '').length;
    const nullRatio = nullCount / values.length;

    // Get non-null values for analysis
    const validValues = values.filter(v => v !== null && v !== undefined && v !== '');

    if (validValues.length === 0) {
        return {
            ...createEmptyAnalysis(columnName),
            nullCount,
            nullRatio: 1,
        };
    }

    // Distinct values
    const distinctValues = new Set(validValues.map(v => String(v).trim().toLowerCase()));
    const distinctCount = distinctValues.size;
    const distinctRatio = distinctCount / validValues.length;

    // Detect type
    const columnType = detectColumnType(validValues, columnName);
    const isNumeric = columnType === 'numeric';
    const isDate = columnType === 'date';
    const isCategorical = columnType === 'categorical' ||
        (distinctCount <= MAX_CATEGORICAL_VALUES && distinctRatio < 0.5);

    // Calculate numeric stats if applicable
    let min: number | undefined;
    let max: number | undefined;
    let avg: number | undefined;

    if (isNumeric) {
        const numericValues = validValues.map(v => parseNumber(v)).filter(v => !isNaN(v));
        if (numericValues.length > 0) {
            min = Math.min(...numericValues);
            max = Math.max(...numericValues);
            avg = numericValues.reduce((a, b) => a + b, 0) / numericValues.length;
        }
    }

    // Suggest aggregation
    const suggestedAggregation = suggestAggregation(columnName, columnType, distinctRatio);

    return {
        name: columnName,
        type: columnType,
        nullCount,
        nullRatio,
        distinctCount,
        distinctRatio,
        sampleValues: Array.from(distinctValues).slice(0, 10),
        isNumeric,
        isCategorical,
        isDate,
        suggestedAggregation,
        min,
        max,
        avg,
    };
}

/**
 * Analyze all columns in a dataset
 */
export function analyzeDataset(data: any[]): Map<string, ColumnAnalysis> {
    if (!data || data.length === 0) return new Map();

    const columns = Object.keys(data[0]);
    const analysis = new Map<string, ColumnAnalysis>();

    for (const col of columns) {
        analysis.set(col, analyzeColumn(data, col));
    }

    return analysis;
}

function createEmptyAnalysis(columnName: string): ColumnAnalysis {
    return {
        name: columnName,
        type: 'unknown',
        nullCount: 0,
        nullRatio: 0,
        distinctCount: 0,
        distinctRatio: 0,
        sampleValues: [],
        isNumeric: false,
        isCategorical: false,
        isDate: false,
        suggestedAggregation: 'count',
    };
}

function detectColumnType(values: any[], columnName: string): ColumnType {
    // Check if column name suggests a date
    if (DATE_PATTERNS.test(columnName)) {
        const dateParseSuccess = values.slice(0, 10).filter(v => !isNaN(Date.parse(String(v)))).length;
        if (dateParseSuccess > values.slice(0, 10).length * 0.7) {
            return 'date';
        }
    }

    // Try to detect by values
    let numericCount = 0;
    let booleanCount = 0;
    let dateCount = 0;

    for (const value of values.slice(0, 20)) {
        const strVal = String(value).trim().toLowerCase();

        // Boolean check
        if (['true', 'false', 'yes', 'no', '1', '0'].includes(strVal)) {
            booleanCount++;
        }

        // Numeric check (handles currency symbols, commas, percentages)
        const numericValue = parseNumber(value);
        if (!isNaN(numericValue)) {
            numericCount++;
        }

        // Date check
        if (!isNaN(Date.parse(String(value))) && String(value).length > 4) {
            dateCount++;
        }
    }

    const sampleSize = Math.min(values.length, 20);
    const threshold = 0.7;

    if (booleanCount / sampleSize > threshold) return 'boolean';
    if (numericCount / sampleSize > threshold) return 'numeric';
    if (dateCount / sampleSize > threshold) return 'date';

    return 'categorical';
}

function suggestAggregation(columnName: string, type: ColumnType, distinctRatio: number): AggregationType {
    const lowerName = columnName.toLowerCase();

    // Currency/Money columns → SUM
    if (CURRENCY_PATTERNS.test(lowerName)) {
        return 'sum';
    }

    // Quantity columns → SUM
    if (QUANTITY_PATTERNS.test(lowerName)) {
        return 'sum';
    }

    // Rate/Percentage columns → AVG
    if (PERCENTAGE_PATTERNS.test(lowerName)) {
        return 'avg';
    }

    // By type
    switch (type) {
        case 'numeric':
            // If low distinct ratio, it might be a score or rating → AVG
            return distinctRatio < 0.1 ? 'avg' : 'sum';
        case 'date':
            return 'count';
        case 'categorical':
        case 'boolean':
            return 'count';
        default:
            return 'count';
    }
}

// ============================================================================
// DATA CLEANING & PARSING
// ============================================================================

/**
 * Parse a value to a number, handling currency symbols, commas, percentages
 */
export function parseNumber(value: any): number {
    if (typeof value === 'number') return value;
    if (value === null || value === undefined || value === '') return NaN;

    const str = String(value).trim();

    // Remove currency symbols and common prefixes
    let cleaned = str.replace(/[$€£¥₹₽₩฿₺₴₪₸₵₡₢₣₤]/g, '');

    // Remove thousand separators (but keep decimal point)
    cleaned = cleaned.replace(/,(?=\d{3})/g, '');

    // Handle percentages
    if (cleaned.endsWith('%')) {
        const num = parseFloat(cleaned.slice(0, -1));
        return isNaN(num) ? NaN : num / 100;
    }

    // Handle parentheses for negative numbers (accounting format)
    if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
        const num = parseFloat(cleaned.slice(1, -1));
        return isNaN(num) ? NaN : -num;
    }

    // Handle K, M, B suffixes
    const lastChar = cleaned.slice(-1).toUpperCase();
    const numPart = cleaned.slice(0, -1);
    if (lastChar === 'K') return parseFloat(numPart) * 1000;
    if (lastChar === 'M') return parseFloat(numPart) * 1000000;
    if (lastChar === 'B') return parseFloat(numPart) * 1000000000;

    return parseFloat(cleaned);
}

/**
 * Clean and normalize data for chart processing
 */
export function cleanData(data: any[], columns: string[]): any[] {
    return data.map(row => {
        const cleanedRow: any = {};
        for (const col of columns) {
            let value = row[col];

            // Handle null/undefined
            if (value === null || value === undefined) {
                cleanedRow[col] = null;
                continue;
            }

            // Trim strings
            if (typeof value === 'string') {
                value = value.trim();
                if (value === '') {
                    cleanedRow[col] = null;
                    continue;
                }
            }

            cleanedRow[col] = value;
        }
        return cleanedRow;
    });
}

// ============================================================================
// DATA AGGREGATION
// ============================================================================

export interface AggregationConfig {
    groupByColumn: string;
    metrics: { column: string; aggregation: AggregationType }[];
}

/**
 * Aggregate data by a dimension column with specified metrics
 */
export function aggregateData(
    data: any[],
    config: AggregationConfig
): { groups: Map<string, any>; sortedKeys: string[] } {
    const { groupByColumn, metrics } = config;

    if (!data || data.length === 0) {
        return { groups: new Map(), sortedKeys: [] };
    }

    // Group data
    const groups = new Map<string, any[]>();

    for (const row of data) {
        const key = row[groupByColumn] !== null && row[groupByColumn] !== undefined
            ? String(row[groupByColumn]).trim()
            : '(Empty)';

        if (key === '' || key === 'undefined' || key === 'null') {
            const normalizedKey = '(Empty)';
            if (!groups.has(normalizedKey)) groups.set(normalizedKey, []);
            groups.get(normalizedKey)!.push(row);
        } else {
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key)!.push(row);
        }
    }

    // Calculate aggregations
    const aggregatedGroups = new Map<string, any>();

    for (const [key, rows] of groups) {
        const aggregated: any = { _groupKey: key, _count: rows.length };

        for (const metric of metrics) {
            const values = rows
                .map(r => parseNumber(r[metric.column]))
                .filter(v => !isNaN(v));

            aggregated[metric.column] = calculateAggregation(values, metric.aggregation);
        }

        aggregatedGroups.set(key, aggregated);
    }

    // Sort by first metric value (descending) by default
    const firstMetric = metrics[0]?.column;
    const sortedKeys = Array.from(aggregatedGroups.keys()).sort((a, b) => {
        if (!firstMetric) return 0;
        const valA = aggregatedGroups.get(a)?.[firstMetric] || 0;
        const valB = aggregatedGroups.get(b)?.[firstMetric] || 0;
        return valB - valA;
    });

    return { groups: aggregatedGroups, sortedKeys };
}

function calculateAggregation(values: number[], type: AggregationType): number {
    if (values.length === 0) return 0;

    switch (type) {
        case 'sum':
            return values.reduce((a, b) => a + b, 0);
        case 'avg':
            return values.reduce((a, b) => a + b, 0) / values.length;
        case 'count':
            return values.length;
        case 'min':
            return Math.min(...values);
        case 'max':
            return Math.max(...values);
        case 'countDistinct':
            return new Set(values).size;
        default:
            return values.reduce((a, b) => a + b, 0);
    }
}

// ============================================================================
// CHART RECOMMENDATIONS
// ============================================================================

/**
 * Recommend optimal chart types based on data characteristics
 */
export function recommendChartTypes(
    xAxisAnalysis: ColumnAnalysis,
    yAxisAnalyses: ColumnAnalysis[],
    dataRowCount: number
): ChartRecommendation[] {
    const recommendations: ChartRecommendation[] = [];

    const distinctCategories = xAxisAnalysis.distinctCount;
    const yAxisCount = yAxisAnalyses.length;
    const isTimeSeries = xAxisAnalysis.isDate;

    // PIE - Good for single metric with few categories
    if (distinctCategories <= 8 && yAxisCount === 1) {
        recommendations.push({
            type: ChartType.PIE,
            score: distinctCategories <= 5 ? 0.9 : 0.7,
            reason: `${distinctCategories} categories with single metric - ideal for pie chart`,
        });
    }

    // BAR - Good for categorical comparison
    if (distinctCategories <= 20) {
        const barScore = yAxisCount <= 2 ? 0.85 : 0.7;
        recommendations.push({
            type: ChartType.BAR,
            score: barScore,
            reason: `Categorical data with ${distinctCategories} groups`,
        });
    }

    // LINE - Good for time series or trends
    if (isTimeSeries || distinctCategories > 10) {
        recommendations.push({
            type: ChartType.LINE,
            score: isTimeSeries ? 0.95 : 0.75,
            reason: isTimeSeries ? 'Time series data' : 'Many data points - line shows trend',
        });
    }

    // AREA - Good for cumulative or time series with volume emphasis
    if (isTimeSeries && yAxisCount <= 2) {
        recommendations.push({
            type: ChartType.AREA,
            score: 0.8,
            reason: 'Time series with volume emphasis',
        });
    }

    // COMBO - Good for multiple metrics of different scales
    if (yAxisCount >= 2) {
        recommendations.push({
            type: ChartType.COMBO,
            score: 0.75,
            reason: 'Multiple metrics - combo chart shows relationships',
        });
    }

    // Sort by score descending
    recommendations.sort((a, b) => b.score - a.score);

    // If no recommendations, default to bar
    if (recommendations.length === 0) {
        recommendations.push({
            type: ChartType.BAR,
            score: 0.5,
            reason: 'Default chart type',
        });
    }

    return recommendations;
}

// ============================================================================
// CHART DATA PREPARATION (MAIN FUNCTION)
// ============================================================================

/**
 * Main function to prepare chart data from raw data
 */
export function prepareChartData(
    rawData: any[],
    xAxisColumn: string,
    yAxisColumns: string[],
    chartType: ChartType
): PreparedChartData {
    const warnings: string[] = [];

    // Handle empty data
    if (!rawData || rawData.length === 0) {
        return {
            data: [],
            series: [],
            xAxisKey: 'name',
            title: 'No Data',
            description: 'Upload data to generate chart',
            warnings: ['No data available'],
        };
    }

    // Validate columns exist
    if (!xAxisColumn) {
        return {
            data: [],
            series: [],
            xAxisKey: 'name',
            title: 'Configure Chart',
            description: 'Drag a column to the X-axis',
            warnings: ['X-axis column not configured'],
        };
    }

    if (yAxisColumns.length === 0) {
        return {
            data: [],
            series: [],
            xAxisKey: 'name',
            title: 'Configure Chart',
            description: 'Drag columns to the Y-axis',
            warnings: ['Y-axis columns not configured'],
        };
    }

    // Analyze columns
    const xAnalysis = analyzeColumn(rawData, xAxisColumn);
    const yAnalyses = yAxisColumns.map(col => analyzeColumn(rawData, col));

    // Check for high null ratios
    if (xAnalysis.nullRatio > 0.5) {
        warnings.push(`X-axis column "${xAxisColumn}" has ${Math.round(xAnalysis.nullRatio * 100)}% empty values`);
    }

    for (const yA of yAnalyses) {
        if (yA.nullRatio > 0.5) {
            warnings.push(`"${yA.name}" has ${Math.round(yA.nullRatio * 100)}% empty values`);
        }
    }

    // Build aggregation config
    const metrics = yAxisColumns.map((col, i) => ({
        column: col,
        aggregation: yAnalyses[i].suggestedAggregation,
    }));

    const aggConfig: AggregationConfig = {
        groupByColumn: xAxisColumn,
        metrics,
    };

    // Aggregate data
    const { groups, sortedKeys } = aggregateData(rawData, aggConfig);

    // Limit to top items to prevent chart overflow
    const topKeys = sortedKeys.slice(0, MAX_CHART_ITEMS);

    if (sortedKeys.length > MAX_CHART_ITEMS) {
        warnings.push(`Showing top ${MAX_CHART_ITEMS} of ${sortedKeys.length} categories`);
    }

    // Filter out all-zero results
    const nonZeroKeys = topKeys.filter(key => {
        const group = groups.get(key);
        return yAxisColumns.some(col => (group?.[col] || 0) > 0);
    });

    if (nonZeroKeys.length === 0 && topKeys.length > 0) {
        warnings.push('All aggregated values are zero');
        // Still show the data even if zero
        nonZeroKeys.push(...topKeys.slice(0, 5));
    }

    // Build chart data points
    const data: DataPoint[] = nonZeroKeys.map(key => {
        const group = groups.get(key)!;
        return {
            name: key,
            metrics: yAxisColumns.map(col => ({
                key: col,
                value: Math.round((group[col] || 0) * 100) / 100, // Round to 2 decimals
            })),
        };
    });

    // Build series
    const series: ChartSeries[] = yAxisColumns.map((col, i) => ({
        key: col,
        name: formatColumnName(col),
        color: CHART_COLORS[i % CHART_COLORS.length],
    }));

    // Generate title and description
    const yAxisNames = yAxisColumns.map(formatColumnName).join(' & ');
    const xAxisName = formatColumnName(xAxisColumn);
    const aggTypes = [...new Set(metrics.map(m => m.aggregation.toUpperCase()))].join('/');

    const title = `${yAxisNames} by ${xAxisName}`;
    const description = `${aggTypes} of ${data.length} ${xAxisName.toLowerCase()} categories`;

    return {
        data,
        series,
        xAxisKey: 'name',
        title,
        description,
        warnings,
    };
}

/**
 * Format column name for display (convert snake_case/camelCase to Title Case)
 */
function formatColumnName(name: string): string {
    return name
        .replace(/_/g, ' ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/\b\w/g, c => c.toUpperCase())
        .trim();
}

// ============================================================================
// VALUE FORMATTING
// ============================================================================

/**
 * Format a numeric value for display
 */
export function formatValue(value: number, type?: 'currency' | 'percentage' | 'number'): string {
    if (isNaN(value)) return '-';

    if (type === 'percentage') {
        return `${(value * 100).toFixed(1)}%`;
    }

    if (type === 'currency') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    }

    // Smart formatting based on magnitude
    if (Math.abs(value) >= 1000000000) {
        return `${(value / 1000000000).toFixed(1)}B`;
    }
    if (Math.abs(value) >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
    }
    if (Math.abs(value) >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
    }
    if (Number.isInteger(value)) {
        return value.toLocaleString();
    }
    return value.toFixed(2);
}

// ============================================================================
// DATA QUALITY CHECK
// ============================================================================

/**
 * Assess overall data quality for charting
 */
export function assessDataQuality(data: any[], columns: string[]): DataQuality {
    const issues: string[] = [];
    const totalRows = data.length;

    if (totalRows === 0) {
        return {
            totalRows: 0,
            completeRows: 0,
            nullRatio: 1,
            duplicateRatio: 0,
            hasOutliers: false,
            issues: ['Dataset is empty'],
        };
    }

    // Count complete rows (no nulls in selected columns)
    let completeRows = 0;
    for (const row of data) {
        const isComplete = columns.every(col =>
            row[col] !== null && row[col] !== undefined && row[col] !== ''
        );
        if (isComplete) completeRows++;
    }

    const nullRatio = 1 - (completeRows / totalRows);

    if (nullRatio > 0.3) {
        issues.push(`High null ratio: ${Math.round(nullRatio * 100)}% of rows have missing values`);
    }

    // Check for duplicates (based on first column)
    const firstCol = columns[0];
    const values = data.map(r => String(r[firstCol]));
    const uniqueValues = new Set(values);
    const duplicateRatio = 1 - (uniqueValues.size / values.length);

    if (duplicateRatio > 0.5 && uniqueValues.size > 1) {
        issues.push('Dataset has many duplicate values in grouping column');
    }

    // Outlier detection for numeric columns (simple IQR method)
    let hasOutliers = false;
    for (const col of columns) {
        const numericValues = data
            .map(r => parseNumber(r[col]))
            .filter(v => !isNaN(v))
            .sort((a, b) => a - b);

        if (numericValues.length > 10) {
            const q1 = numericValues[Math.floor(numericValues.length * 0.25)];
            const q3 = numericValues[Math.floor(numericValues.length * 0.75)];
            const iqr = q3 - q1;
            const lowerBound = q1 - 1.5 * iqr;
            const upperBound = q3 + 1.5 * iqr;

            const outlierCount = numericValues.filter(v => v < lowerBound || v > upperBound).length;
            if (outlierCount / numericValues.length > 0.05) {
                hasOutliers = true;
                issues.push(`"${col}" may contain outliers`);
            }
        }
    }

    return {
        totalRows,
        completeRows,
        nullRatio,
        duplicateRatio,
        hasOutliers,
        issues,
    };
}
