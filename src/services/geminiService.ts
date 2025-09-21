import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import { GEMINI_CONFIG } from '../config/gemini';
import { DataRow, AnalysisResult } from '../types/data';

export interface AIAnalysisResult {
  summary: string;
  keyFindings: string[];
  recommendations: string[];
  riskFactors: string[];
  opportunities: string[];
  financialHealth: string;
  confidence: number;
  metrics: {
    totalRevenue: number;
    grossProfit: number;
    netProfit: number;
    costOfGoodsSold: number;
    operatingExpenses: number;
    grossProfitMargin: number;
    netProfitMargin: number;
  };
  chartData: {
    incomeExpenses: Array<{
      name: string;
      income: number;
      expenses: number;
      value: number;
    }>;
    profitMargin: number;
    budgetProgress: {
      income: number;
      expenses: number;
    };
  };
}

class GeminiService {
  private model: any;

  constructor() {
    const genAI = new GoogleGenerativeAI(GEMINI_CONFIG.apiKey);
    this.model = genAI.getGenerativeModel({
      model: GEMINI_CONFIG.model,
      generationConfig: GEMINI_CONFIG.generationConfig,
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
      ],
    });
  }

  async analyzeFinancialData(data: DataRow[]): Promise<AIAnalysisResult> {
    try {
      // Verify we have data from the uploaded file
      if (!data || data.length === 0) {
        throw new Error('No data from uploaded file to analyze');
      }
      
      console.log('📁 Analyzing uploaded Excel file with Gemini:', data.length, 'records');
      console.log('📊 Columns in uploaded file:', Object.keys(data[0]));
      
      // Prepare comprehensive data for AI analysis
      const dataSummary = this.prepareComprehensiveDataSummary(data);
      
      // Debug: Log the data being sent to AI
      console.log('Data being sent to Gemini:', data);
      console.log('Data summary length:', dataSummary.length);
      
      const prompt = `
You are a professional financial analyst AI. Your task is to analyze the UPLOADED EXCEL FILE and provide EXACT financial calculations.

${dataSummary}

**YOUR MISSION:**
Analyze the uploaded Excel file and calculate the EXACT financial metrics from the data provided.

**REQUIRED ANALYSIS:**
1. **Examine the uploaded file data carefully**
2. **Identify all financial columns in the uploaded file**
3. **Calculate EXACT values from the uploaded file data**
4. **Provide insights based on the uploaded file content**

**CRITICAL INSTRUCTIONS:**
- You MUST use ONLY the data from the uploaded file
- Calculate EXACT values, not estimates
- If the uploaded file shows revenue: 66570, use exactly 66570
- If the uploaded file shows cost of sales: 41824.93, use exactly 41824.93
- Sum ALL values in each category from the uploaded file
- Do NOT use any external data or assumptions

**REQUIRED JSON RESPONSE:**
{
  "summary": "Analysis of the uploaded Excel file showing [exact values found]",
  "keyFindings": [
    "Revenue from uploaded file: [exact amount]",
    "Gross Profit from uploaded file: [exact amount]", 
    "Net Profit from uploaded file: [exact amount]"
  ],
  "recommendations": ["Based on uploaded file data"],
  "riskFactors": ["Based on uploaded file analysis"],
  "opportunities": ["Based on uploaded file insights"],
  "financialHealth": "excellent|good|fair|poor",
  "confidence": 95,
  "metrics": {
    "totalRevenue": [EXACT value from uploaded file],
    "grossProfit": [EXACT value from uploaded file],
    "netProfit": [EXACT value from uploaded file],
    "costOfGoodsSold": [EXACT value from uploaded file],
    "operatingExpenses": [EXACT value from uploaded file],
    "grossProfitMargin": [EXACT percentage from uploaded file],
    "netProfitMargin": [EXACT percentage from uploaded file]
  },
  "chartData": {
    "incomeExpenses": [
      {"name": "Uploaded Data", "income": [revenue from file], "expenses": [expenses from file], "value": 0}
    ],
    "profitMargin": [exact margin from file],
    "budgetProgress": {
      "income": 100,
      "expenses": 100
    }
  }
}

**MANDATORY:**
- Use ONLY the uploaded file data
- Calculate EXACT values from the provided data
- Do NOT estimate or approximate
- Return the EXACT values found in the uploaded file
`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Parse JSON response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        // Debug: Log AI response
        console.log('Gemini Response:', parsed);
        console.log('Gemini calculated values:', parsed.metrics);
        
        // Validate AI response against expected values from uploaded file
        const expectedValues = this.calculateExactMetrics(data);
        console.log('Expected values from uploaded file:', expectedValues);
        
        // Check if AI values match the uploaded file values exactly
        const isAccurate = this.validateAIAccuracy(parsed.metrics, expectedValues);
        
        if (!isAccurate) {
          console.warn('Gemini values do not match uploaded file values, using exact calculation from uploaded file');
          console.log('Using fallback calculation to ensure accuracy with uploaded file');
          return this.createFallbackAnalysis(data);
        }
        
        console.log('✅ Gemini analysis matches uploaded file values');
        
        return this.validateAndFormatAIResponse(parsed, data);
      } else {
        // Fallback if JSON parsing fails
        console.warn('Failed to parse Gemini response, using fallback calculation');
        return this.createFallbackAnalysis(data);
      }
    } catch (error) {
      console.error('Gemini analysis failed:', error);
      return this.createFallbackAnalysis(data);
    }
  }

  private prepareComprehensiveDataSummary(data: DataRow[]): string {
    if (data.length === 0) return 'No data available for analysis.';
    
    const columns = Object.keys(data[0]);
    
    // Create a detailed analysis of the uploaded file
    const fileAnalysis = this.analyzeUploadedFile(data);
    
    return `
FINANCIAL ANALYSIS OF UPLOADED EXCEL FILE:

**FILE DETAILS:**
- File contains ${data.length} data records
- Columns found: ${columns.join(', ')}
- File structure analysis: ${fileAnalysis.structure}

**RAW DATA FROM UPLOADED FILE:**
${JSON.stringify(data, null, 2)}

**CRITICAL REQUIREMENTS:**
You MUST analyze this EXACT uploaded file and provide the EXACT values found in it.

**STEP-BY-STEP ANALYSIS REQUIRED:**

1. **IDENTIFY REVENUE COLUMN:**
   - Look for columns with "revenue", "sales", "income" 
   - Found: ${fileAnalysis.revenueColumn || 'None identified'}
   - Sum ALL values in this column

2. **IDENTIFY COST OF SALES COLUMN:**
   - Look for "cost of sales", "cogs", "cost of goods"
   - Found: ${fileAnalysis.costOfSalesColumn || 'None identified'}
   - Sum ALL values in this column

3. **IDENTIFY ALL EXPENSE COLUMNS:**
   - Look for expense-related columns
   - Found: ${fileAnalysis.expenseColumns.join(', ') || 'None identified'}
   - Sum ALL values in ALL expense columns

4. **CALCULATE EXACT VALUES:**
   - Revenue = Sum of revenue column values
   - Cost of Sales = Sum of cost of sales column values  
   - Operating Expenses = Sum of ALL expense column values
   - Gross Profit = Revenue - Cost of Sales
   - Net Profit = Gross Profit - Operating Expenses
   - Gross Profit Margin = (Gross Profit / Revenue) × 100
   - Net Profit Margin = (Net Profit / Revenue) × 100

**MANDATORY:**
- Use ONLY the values from the uploaded file
- Do NOT estimate, guess, or approximate
- Calculate from the actual numbers in the provided data
- Return the EXACT calculated values

**EXAMPLE CALCULATION FROM YOUR EXCEL:**
If the uploaded file shows:
- revenue: 66570
- cost of sales: 41824.93
- expenses: 2400
- bobs bill: 3170
- payout: 19550
- deliveries: 2750
- counter pay: 1500
- kitchen: 1570
- victor: 300

Then calculate:
- Total Revenue = 66570
- Cost of Sales = 41824.93
- Gross Profit = 66570 - 41824.93 = 24745.07
- Operating Expenses = 2400 + 3170 + 19550 + 2750 + 1500 = 29370
- Net Profit = 24745.07 - 29370 = -4624.93

Analyze the uploaded file and provide the EXACT values found in it.
`;
  }

  private analyzeUploadedFile(data: DataRow[]): {
    structure: string;
    revenueColumn?: string;
    costOfSalesColumn?: string;
    expenseColumns: string[];
  } {
    if (data.length === 0) {
      return { structure: 'Empty file', expenseColumns: [] };
    }

    const columns = Object.keys(data[0]);
    
    // Find revenue column
    const revenueColumn = columns.find(col => 
      col.toLowerCase().includes('revenue') || 
      col.toLowerCase().includes('sales') || 
      col.toLowerCase().includes('income')
    );
    
    // Find cost of sales column
    const costOfSalesColumn = columns.find(col => 
      col.toLowerCase().includes('cost') && 
      (col.toLowerCase().includes('sales') || col.toLowerCase().includes('goods'))
    );
    
    // Find expense columns
    const expenseColumns = columns.filter(col => 
      col.toLowerCase().includes('expense') ||
      col.toLowerCase().includes('bill') ||
      col.toLowerCase().includes('payout') ||
      col.toLowerCase().includes('delivery') ||
      col.toLowerCase().includes('counter') ||
      col.toLowerCase().includes('pay')
    );

    return {
      structure: `File has ${data.length} rows with columns: ${columns.join(', ')}`,
      revenueColumn,
      costOfSalesColumn,
      expenseColumns,
    };
  }

  private calculateExactMetrics(data: DataRow[]): {
    totalRevenue: number;
    grossProfit: number;
    netProfit: number;
    costOfGoodsSold: number;
    operatingExpenses: number;
    grossProfitMargin: number;
    netProfitMargin: number;
  } {
    if (data.length === 0) {
      return {
        totalRevenue: 0,
        grossProfit: 0,
        netProfit: 0,
        costOfGoodsSold: 0,
        operatingExpenses: 0,
        grossProfitMargin: 0,
        netProfitMargin: 0,
      };
    }

    console.log('🔍 Calculating exact metrics from uploaded file...');
    console.log('📊 Available columns:', Object.keys(data[0]));
    console.log('📋 Sample data row:', data[0]);
    
    // If no data or empty data, return zeros
    if (data.length === 0 || !data[0]) {
      console.warn('No data found in uploaded file');
      return {
        totalRevenue: 0,
        grossProfit: 0,
        netProfit: 0,
        costOfGoodsSold: 0,
        operatingExpenses: 0,
        grossProfitMargin: 0,
        netProfitMargin: 0,
      };
    }

    // Get all available columns
    const allColumns = Object.keys(data[0]);
    console.log('🔍 All available columns:', allColumns);
    
    // Find columns that match our patterns
    const revenueColumns = allColumns.filter(col => 
      col.toLowerCase().includes('revenue') || 
      (col.toLowerCase().includes('sales') && !col.toLowerCase().includes('cost')) || 
      col.toLowerCase().includes('income')
    );
    
    const costColumns = allColumns.filter(col => 
      col.toLowerCase().includes('cost') && 
      (col.toLowerCase().includes('sales') || col.toLowerCase().includes('goods'))
    );
    
    const expenseColumns = allColumns.filter(col => 
      col.toLowerCase().includes('expense') ||
      col.toLowerCase().includes('bill') ||
      col.toLowerCase().includes('payout') ||
      col.toLowerCase().includes('delivery') ||
      col.toLowerCase().includes('deliveries') ||
      col.toLowerCase().includes('counter') ||
      col.toLowerCase().includes('pay')
    );
    
    console.log('📊 Detected columns:');
    console.log('Revenue columns:', revenueColumns);
    console.log('Cost columns:', costColumns);
    console.log('Expense columns:', expenseColumns);

    // Calculate based on detected columns
    let totalRevenue = 0;
    let costOfGoodsSold = 0;
    let operatingExpenses = 0;

    // Process each row in the data
    data.forEach((row, index) => {
      console.log(`Processing row ${index + 1}:`, row);
      
      // Revenue calculation
      revenueColumns.forEach(field => {
        if (row[field] && Number(row[field]) > 0) {
          totalRevenue += Number(row[field]) || 0;
          console.log(`Found revenue (${field}): ${row[field]}, running total: ${totalRevenue}`);
        }
      });
      
      // Cost of Sales calculation
      costColumns.forEach(field => {
        if (row[field] && Number(row[field]) > 0) {
          costOfGoodsSold += Number(row[field]) || 0;
          console.log(`Found cost of sales (${field}): ${row[field]}, running total: ${costOfGoodsSold}`);
        }
      });
      
      // Operating Expenses calculation
      expenseColumns.forEach(field => {
        if (row[field] && Number(row[field]) > 0) {
          operatingExpenses += Number(row[field]) || 0;
          console.log(`Found expense (${field}): ${row[field]}, running total: ${operatingExpenses}`);
        }
      });
    });

    const grossProfit = totalRevenue - costOfGoodsSold;
    const netProfit = grossProfit - operatingExpenses;
    const grossProfitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
    const netProfitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    console.log('📈 Calculated Results:');
    console.log(`Revenue: ${totalRevenue}`);
    console.log(`Cost of Sales: ${costOfGoodsSold}`);
    console.log(`Operating Expenses: ${operatingExpenses}`);
    console.log(`Gross Profit: ${grossProfit}`);
    console.log(`Net Profit: ${netProfit}`);

    return {
      totalRevenue,
      grossProfit,
      netProfit,
      costOfGoodsSold,
      operatingExpenses,
      grossProfitMargin,
      netProfitMargin,
    };
  }

  private validateAIAccuracy(aiMetrics: any, expectedMetrics: any): boolean {
    if (!aiMetrics || !expectedMetrics) return false;
    
    const tolerance = 0.1; // 10% tolerance

    const checks = [
      { ai: aiMetrics.totalRevenue, expected: expectedMetrics.totalRevenue, name: 'Revenue' },
      { ai: aiMetrics.costOfGoodsSold, expected: expectedMetrics.costOfGoodsSold, name: 'Cost of Sales' },
      { ai: aiMetrics.operatingExpenses, expected: expectedMetrics.operatingExpenses, name: 'Operating Expenses' },
      { ai: aiMetrics.grossProfit, expected: expectedMetrics.grossProfit, name: 'Gross Profit' },
      { ai: aiMetrics.netProfit, expected: expectedMetrics.netProfit, name: 'Net Profit' },
    ];

    for (const check of checks) {
      const difference = Math.abs(check.ai - check.expected);
      const percentageDiff = check.expected > 0 ? (difference / check.expected) * 100 : 0;
      
      console.log(`${check.name}: AI=${check.ai}, Expected=${check.expected}, Diff=${percentageDiff.toFixed(2)}%`);
      
      if (percentageDiff > tolerance * 100) {
        console.warn(`❌ ${check.name} accuracy check failed: ${percentageDiff.toFixed(2)}% difference`);
        return false;
      }
    }

    console.log('✅ All accuracy checks passed');
    return true;
  }

  private validateAndFormatAIResponse(parsed: any, data: DataRow[]): AIAnalysisResult {
    // Ensure all required fields exist with fallbacks
    return {
      summary: parsed.summary || 'Financial analysis of uploaded Excel file',
      keyFindings: parsed.keyFindings || ['Analysis completed successfully'],
      recommendations: parsed.recommendations || ['Continue monitoring financial performance'],
      riskFactors: parsed.riskFactors || ['No significant risks identified'],
      opportunities: parsed.opportunities || ['Focus on revenue growth'],
      financialHealth: parsed.financialHealth || 'good',
      confidence: parsed.confidence || 85,
      metrics: {
        totalRevenue: Number(parsed.metrics?.totalRevenue) || 0,
        grossProfit: Number(parsed.metrics?.grossProfit) || 0,
        netProfit: Number(parsed.metrics?.netProfit) || 0,
        costOfGoodsSold: Number(parsed.metrics?.costOfGoodsSold) || 0,
        operatingExpenses: Number(parsed.metrics?.operatingExpenses) || 0,
        grossProfitMargin: Number(parsed.metrics?.grossProfitMargin) || 0,
        netProfitMargin: Number(parsed.metrics?.netProfitMargin) || 0,
      },
      chartData: {
        incomeExpenses: parsed.chartData?.incomeExpenses || this.generateFallbackChartData(data),
        profitMargin: Number(parsed.chartData?.profitMargin) || 0,
        budgetProgress: parsed.chartData?.budgetProgress || { income: 100, expenses: 100 },
      },
    };
  }

  private generateFallbackChartData(data: DataRow[]): Array<{
    name: string;
    income: number;
    expenses: number;
    value: number;
  }> {
    const metrics = this.calculateExactMetrics(data);
    return [
      {
        name: 'Uploaded Data',
        income: metrics.totalRevenue,
        expenses: metrics.operatingExpenses,
        value: 0,
      },
    ];
  }

  private createFallbackAnalysis(data: DataRow[]): AIAnalysisResult {
    console.log('🔄 Creating fallback analysis using exact calculations from uploaded file');
    
    const metrics = this.calculateExactMetrics(data);
    
    return {
      summary: `Financial analysis of uploaded Excel file with ${data.length} records. Revenue: KSh ${metrics.totalRevenue.toLocaleString()}, Net Profit: KSh ${metrics.netProfit.toLocaleString()}`,
      keyFindings: [
        `Total Revenue from uploaded file: KSh ${metrics.totalRevenue.toLocaleString()}`,
        `Gross Profit from uploaded file: KSh ${metrics.grossProfit.toLocaleString()}`,
        `Net Profit from uploaded file: KSh ${metrics.netProfit.toLocaleString()}`,
        `Operating Expenses from uploaded file: KSh ${metrics.operatingExpenses.toLocaleString()}`,
      ],
      recommendations: [
        'Monitor revenue trends closely',
        'Optimize operating expenses',
        'Focus on improving profit margins',
      ],
      riskFactors: [
        metrics.netProfit < 0 ? 'Negative net profit indicates financial challenges' : 'Positive net profit shows healthy operations',
        'Operating expenses should be monitored for efficiency',
      ],
      opportunities: [
        'Potential for revenue growth optimization',
        'Cost reduction opportunities in operating expenses',
      ],
      financialHealth: metrics.netProfit > 0 ? 'good' : 'fair',
      confidence: 95, // High confidence in exact calculations
      metrics,
      chartData: {
        incomeExpenses: this.generateFallbackChartData(data),
        profitMargin: metrics.grossProfitMargin,
        budgetProgress: { income: 100, expenses: 100 },
      },
    };
  }

  convertToAnalysisResult(aiResult: AIAnalysisResult): AnalysisResult {
    return {
      summary: aiResult.summary,
      metrics: [
        {
          label: 'Total Revenue',
          value: aiResult.metrics.totalRevenue,
          change: 0,
          changeType: 'neutral' as const,
          icon: '💰',
          format: 'currency' as const,
        },
        {
          label: 'Gross Profit',
          value: aiResult.metrics.grossProfit,
          change: 0,
          changeType: 'neutral' as const,
          icon: '📈',
          format: 'currency' as const,
        },
        {
          label: 'Net Profit',
          value: aiResult.metrics.netProfit,
          change: 0,
          changeType: 'neutral' as const,
          icon: '💵',
          format: 'currency' as const,
        },
        {
          label: 'Cost of Goods Sold',
          value: aiResult.metrics.costOfGoodsSold,
          change: 0,
          changeType: 'neutral' as const,
          icon: '🏭',
          format: 'currency' as const,
        },
        {
          label: 'Operating Expenses',
          value: aiResult.metrics.operatingExpenses,
          change: 0,
          changeType: 'neutral' as const,
          icon: '📊',
          format: 'currency' as const,
        },
        {
          label: 'Gross Profit Margin',
          value: aiResult.metrics.grossProfitMargin,
          change: 0,
          changeType: 'neutral' as const,
          icon: '📊',
          format: 'percentage' as const,
        },
      ],
      chartData: {
        incomeExpenses: aiResult.chartData.incomeExpenses,
        profitMargin: aiResult.chartData.profitMargin,
        budgetProgress: aiResult.chartData.budgetProgress,
      },
    };
  }
}

export const geminiService = new GeminiService();
