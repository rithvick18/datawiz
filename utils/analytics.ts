import { ChartConfig, UserRole } from '../types';

const SENSITIVE_COLUMNS = ['profit', 'margin', 'salary', 'bonus', 'commission', 'cost', 'ssn', 'password', 'secret'];

export const findColumnForValue = (data: any[], value: any): string | null => {
  if (!data || data.length === 0) return null;
  const strVal = String(value).trim().toLowerCase();

  // Check a sample of rows to find which column contains this value
  const sample = data.slice(0, 50);
  const keys = Object.keys(sample[0]);

  for (const key of keys) {
    const found = sample.some(row => String(row[key]).trim().toLowerCase() === strVal);
    if (found) return key;
  }
  return null;
};

// Robust Security Function: Handles both RLS (Rows) and CLS (Columns)
export const applyRoleBasedSecurity = (data: any[], role: UserRole): { data: any[], filterLabel?: string } => {
  if (!data || data.length === 0) return { data: [] };

  let securedData = [...data];
  let filterLabel = '';

  // 1. Column Level Security (CLS): Redact sensitive columns for Viewers
  if (role === 'Viewer') {
    securedData = securedData.map(row => {
      const newRow = { ...row };
      Object.keys(newRow).forEach(key => {
        if (SENSITIVE_COLUMNS.some(sensitive => key.toLowerCase().includes(sensitive))) {
          delete newRow[key];
        }
      });
      return newRow;
    });
  }

  // Admin sees everything (Rows)
  if (role === 'Admin') return { data: securedData };

  // 2. Row Level Security (RLS): Filter rows based on role logic
  // Find a suitable column for RLS (categorical, low cardinality > 1)
  const columns = Object.keys(securedData[0]);
  let rlsColumn = '';
  let distinctValues: string[] = [];

  // Preference list for columns to filter on (business units/regions)
  const preferred = ['region', 'country', 'department', 'division', 'segment', 'category', 'status', 'market'];

  // Try preferred columns
  for (const p of preferred) {
    const found = columns.find(c => c.toLowerCase().includes(p));
    if (found) {
      const values = Array.from(new Set(securedData.map(d => String(d[found]))));
      if (values.length > 1) {
        rlsColumn = found;
        distinctValues = values;
        break;
      }
    }
  }

  // If no preferred, try any string column with 2-15 distinct values
  if (!rlsColumn) {
    for (const c of columns) {
      if (typeof securedData[0][c] === 'string') {
        const values = Array.from(new Set(securedData.map(d => String(d[c]))));
        if (values.length > 1 && values.length < 15) {
          rlsColumn = c;
          distinctValues = values;
          break;
        }
      }
    }
  }

  if (!rlsColumn) return { data: securedData };

  // Simulate Role assignments
  // Manager gets the 1st distinct value (e.g. "North")
  // Viewer gets the 2nd distinct value (e.g. "South") or 1st if only 1.
  let targetValue = distinctValues[0];
  if (role === 'Viewer' && distinctValues.length > 1) {
    targetValue = distinctValues[1];
  }

  const filtered = securedData.filter(d => String(d[rlsColumn]) === targetValue);
  return {
    data: filtered,
    filterLabel: `${rlsColumn}: ${targetValue}`
  };
};

// Simulate RLS for AI generated mock data (when no raw data file exists)
export const applyMockDataRLS = (chart: ChartConfig, role: UserRole): ChartConfig => {
  if (role === 'Admin') return chart;

  // Simulation factors
  // Manager: 60-70% of totals
  // Viewer: 30-40% of totals
  const factor = role === 'Manager' ? 0.65 : 0.35;

  const newData = chart.data.map(point => ({
    ...point,
    metrics: point.metrics.map(m => ({
      ...m,
      value: Math.floor(m.value * factor)
    }))
  }));

  // Hide sensitive series for Viewer in mock data
  let finalSeries = chart.series;
  if (role === 'Viewer') {
    const safeSeries = chart.series.filter(s => !SENSITIVE_COLUMNS.some(sens => s.key.toLowerCase().includes(sens) || s.name.toLowerCase().includes(sens)));
    // If we filtered everything, keep at least one to prevent crash, but maybe rename it
    if (safeSeries.length === 0 && chart.series.length > 0) {
      finalSeries = [{ ...chart.series[0], name: 'Redacted', key: 'redacted' }];
    } else {
      finalSeries = safeSeries;
    }
  }

  return {
    ...chart,
    series: finalSeries,
    data: newData,
    description: `${chart.description} [Filtered for ${role}]`
  };
};

// Cross-filter mock data when no raw data is available
// Highlights matching data points and dims non-matching ones
export const applyMockCrossFilter = (
  chart: ChartConfig,
  filterValue: string | null,
  sourceChartId: string
): ChartConfig => {
  // Don't filter the source chart itself
  if (!filterValue || chart.id === sourceChartId) return chart;

  // Check if this chart has data that matches the filter value
  const hasMatchingData = chart.data.some(
    point => point.name.toLowerCase() === filterValue.toLowerCase()
  );

  if (!hasMatchingData) {
    // If no direct match, simulate filtering by reducing values for non-related data
    // This creates a visual effect of the filter being applied
    const newData = chart.data.map(point => ({
      ...point,
      metrics: point.metrics.map(m => ({
        ...m,
        // Reduce non-matching data to ~20% to simulate filtering effect
        value: Math.floor(m.value * 0.2)
      }))
    }));

    return {
      ...chart,
      data: newData,
      description: `${chart.description} [Filtered by: ${filterValue}]`
    };
  }

  // If there's a match, show only the matching data point prominently
  const newData = chart.data.map(point => ({
    ...point,
    metrics: point.metrics.map(m => ({
      ...m,
      value: point.name.toLowerCase() === filterValue.toLowerCase()
        ? m.value  // Keep full value for match
        : Math.floor(m.value * 0.15) // Significantly reduce others
    }))
  }));

  return {
    ...chart,
    data: newData,
    description: `${chart.description} [Showing: ${filterValue}]`
  };
};

export const aggregateChartData = (
  rawData: any[],
  baseChart: ChartConfig
): ChartConfig => {
  if (!rawData || rawData.length === 0) return baseChart;

  // 1. Identify Dimension Column
  const xValues = baseChart.data.map(d => d.name);
  const keys = Object.keys(rawData[0]);
  let dimensionCol: string | null = null;
  let maxScore = 0;

  // Find which column matches the x-axis values best
  for (const key of keys) {
    let matchCount = 0;
    const sampleSize = Math.min(xValues.length, 20);
    for (let i = 0; i < sampleSize; i++) {
      // Loose match
      if (rawData.some(r => String(r[key]).toLowerCase() === String(xValues[i]).toLowerCase())) {
        matchCount++;
      }
    }
    if (matchCount > maxScore) {
      maxScore = matchCount;
      dimensionCol = key;
    }
  }

  if (!dimensionCol || maxScore === 0) return baseChart;

  // 2. Identify Metric Columns
  const metricMap: Record<string, string> = {};
  const seriesKeys = baseChart.series.map(s => s.key);

  for (const sKey of seriesKeys) {
    let match = keys.find(k => k === sKey);
    if (!match) match = keys.find(k => k.toLowerCase() === sKey.toLowerCase());
    if (!match) match = keys.find(k => k.toLowerCase().includes(sKey.toLowerCase()) || sKey.toLowerCase().includes(k.toLowerCase()));
    // Also try matching by removing spaces and special characters
    if (!match) {
      const normalizedSKey = sKey.toLowerCase().replace(/[^a-z0-9]/g, '');
      match = keys.find(k => k.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedSKey);
    }

    if (match) metricMap[sKey] = match;
  }

  // If no metric columns found, return baseChart as-is
  if (Object.keys(metricMap).length === 0) return baseChart;

  // 3. Aggregate
  const groups: Record<string, any[]> = {};
  rawData.forEach(row => {
    const val = row[dimensionCol!] !== undefined && row[dimensionCol!] !== null ? String(row[dimensionCol!]) : "Unknown";
    if (!groups[val]) groups[val] = [];
    groups[val].push(row);
  });

  const newData = baseChart.data.map(point => {
    const groupKey = Object.keys(groups).find(k => k.toLowerCase() === point.name.toLowerCase());
    const groupData = groupKey ? groups[groupKey] : [];

    const newMetrics = point.metrics.map((m: any) => {
      const col = metricMap[m.key];

      // If the column was not mapped, keep original value
      if (!col) return m;

      // If the column doesn't exist in data, keep original value
      if (!rawData[0].hasOwnProperty(col)) return m;

      // If no matching group data, keep original value
      if (groupData.length === 0) return m;

      const sum = groupData.reduce((acc, row) => {
        const val = parseFloat(row[col]);
        return acc + (isNaN(val) ? 0 : val);
      }, 0);

      return { ...m, value: sum };
    });

    return { ...point, metrics: newMetrics };
  });

  // Check if aggregation resulted in all zeros - if so, return original
  const hasNonZeroValues = newData.some(point =>
    point.metrics.some((m: any) => m.value > 0)
  );

  if (!hasNonZeroValues) return baseChart;

  return { ...baseChart, data: newData };
};
