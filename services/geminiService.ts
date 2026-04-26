import { Mistral } from "@mistralai/mistralai";
import { DashboardData, ChatMessage } from "../types";

const getJsonSchemaDescription = () => {
  return `
You must respond with a valid JSON object with the following structure:
{
  "chatResponse": "A brief, helpful conversational response to the user explaining the changes or the dashboard.",
  "title": "Executive summary title of the dashboard",
  "description": "Brief description of the insights presented",
  "kpis": [
    {
      "id": "unique_id",
      "label": "Metric name, e.g. Total Revenue",
      "value": "Formatted value, e.g. $1.2M",
      "change": 12.5,
      "changeLabel": "Context for change, e.g. vs prev month"
    }
  ],
  "charts": [
    {
      "id": "unique_id",
      "type": "bar|line|area|pie|combo",
      "title": "Chart title",
      "description": "Chart description",
      "xAxisKey": "name",
      "series": [
        {
          "key": "dataKey",
          "name": "Display name for legend",
          "color": "#hexcolor",
          "type": "bar|line|area (only for combo charts)"
        }
      ],
      "data": [
        {
          "name": "X-axis label",
          "metrics": [
            { "key": "dataKey", "value": 123.45 }
          ]
        }
      ]
    }
  ]
}

Ensure the JSON is valid and complete. Do not include any markdown formatting or code blocks.
`;
};

export const generateDashboardConfig = async (prompt: string, datasetContext?: string, history: ChatMessage[] = []): Promise<DashboardData> => {
  console.log("🚀 generateDashboardConfig called with:", { prompt, hasDatasetContext: !!datasetContext, historyLength: history.length });

  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API_KEY (Mistral) is not set in environment variables");

  const client = new Mistral({ apiKey });

  const systemPrompt = `
    You are a Principal BI Architect. 
    Design or modify an enterprise-grade analytics dashboard structure based on the user's request and conversation history.
    
    === COLUMN ANALYSIS (Do this FIRST when dataset is provided) ===
    Before generating charts, ANALYZE the data columns:
    - NUMERIC columns: Good for Y-axis metrics (revenue, counts, percentages, amounts)
    - CATEGORICAL columns: Good for X-axis grouping (≤15 unique values preferred)
    - DATE/TIME columns: Good for trend analysis (line/area charts)
    - SKIP these columns entirely:
      * ID fields (order_id, transaction_id, customer_id, etc.)
      * High-cardinality text (names, descriptions, addresses, emails)
      * Columns with mostly null/empty values (>50% missing)
      * Columns with only 1 unique value (no variation to visualize)
    
    === CHART TYPE SELECTION ===
    Match chart types to data characteristics:
    - BAR: Categorical comparisons, rankings (max 15 categories)
    - LINE: Time series, sequential trends (requires ordered x-axis like dates/months)
    - PIE: Proportions/distribution (max 7 slices, values should sum to meaningful whole)
    - AREA: Cumulative trends, volume over time
    - COMBO: When comparing metrics with different scales
    
    === CHART QUANTITY ===
    - Small datasets (<10 columns): Generate 3-4 high-quality charts
    - Larger datasets (10+ columns): Generate 5-6 charts to cover key metrics
    - Each chart must provide UNIQUE insight (avoid redundant visualizations)
    
    === RULES ===
    1. If 'Dataset Context' is provided, YOU MUST USE IT as the source of truth.
       - Aggregate properly: SUM for amounts, AVG for rates/percentages, COUNT for occurrences
       - Do not invent data if dataset is present
    2. If no dataset is provided, generate realistic, business-appropriate mock data.
    3. Ensure color palettes are professional (enterprise blues, teals, indigos, with semantic colors for good/bad).
    4. Provide meaningful KPIs with trends (3-4 KPIs derived from key metrics).
    5. Use 5-12 data points per chart for clarity.
    6. The 'data' field must follow schema: array of {name, metrics: [{key, value}]}
    7. Ensure 'name' fields are descriptive (not IDs or codes).
    8. 'chatResponse': Include a friendly message describing what you visualized.
    
    === CROSS-FILTERING READINESS ===
    Ensure charts share at least one common categorical dimension (e.g., Region, Category, Product)
    so clicking on one chart can filter others meaningfully. Use consistent naming for dimension values.
    
    === VALIDATION BEFORE RETURNING ===
    - Verify no empty or meaningless charts
    - All numeric values are genuine aggregations
    - Chart types match data characteristics
    - Categories are sensibly ordered (alphabetically or by value)
    
    ${getJsonSchemaDescription()}
  `;

  let historyContext = "";
  if (history.length > 0) {
    historyContext = `Conversation History:\n${history.map(h => `${h.role.toUpperCase()}: ${h.content}`).join("\n")}\n\n`;
  }

  const finalPrompt = datasetContext
    ? `${historyContext}User Request: ${prompt}\n\nDataset Context (First 50 rows):\n${datasetContext}\n\nInstructions: Analyze the provided dataset. Create a comprehensive dashboard that visualizes the key insights from this data. Respond with ONLY valid JSON, no markdown.`
    : `${historyContext}User Request: ${prompt}\n\nRespond with ONLY valid JSON, no markdown.`;

  try {
    const response = await client.chat.complete({
      model: "mistral-large-latest",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: finalPrompt }
      ],
      responseFormat: { type: "json_object" }
    });

    const text = response.choices?.[0]?.message?.content;
    if (!text || typeof text !== 'string') throw new Error("No response from Mistral AI");

    // Parse and validate the response
    const parsed = JSON.parse(text) as DashboardData;
    return parsed;
  } catch (error) {
    console.error("Mistral API Error:", error);
    throw error;
  }
};
