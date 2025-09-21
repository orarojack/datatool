import { DataRow, AnalysisResult, ChartData, Metric } from '../types/data';

export const analyzeData = (data: DataRow[]): AnalysisResult => {
  if (!data || data.length === 0) {
    return {
      metrics: [],
      chartData: {
        incomeExpenses: [],
        profitMargin: 0,
        budgetProgress: { income: 0, expenses: 0 }
      },
      summary: 'No data available for analysis'
    };
  }

  // Get column names
  const columns = Object.keys(data[0]);
  
  // Try to identify key financial columns
  const revenueColumn = columns.find(col => 
    col.toLowerCase().includes('revenue') ||
    col.toLowerCase().includes('sales') ||
    col.toLowerCase().includes('income')
  );
  
  const costOfGoodsSoldColumn = columns.find(col => 
    col.toLowerCase().includes('cogs') ||
    col.toLowerCase().includes('cost of goods') ||
    col.toLowerCase().includes('cost of sales') ||
    col.toLowerCase().includes('direct cost')
  );
  
  const operatingExpensesColumn = columns.find(col => 
    col.toLowerCase().includes('operating') ||
    col.toLowerCase().includes('expense') || 
    col.toLowerCase().includes('cost') ||
    col.toLowerCase().includes('spending')
  );

  const dateColumn = columns.find(col => 
    col.toLowerCase().includes('date') || 
    col.toLowerCase().includes('month') ||
    col.toLowerCase().includes('time')
  );

  // Calculate totals and trends - only from real data
  const totalRevenue = revenueColumn ? data.reduce((sum, row) => {
    const value = Number(row[revenueColumn]) || 0;
    return sum + value;
  }, 0) : 0;

  const totalCostOfGoodsSold = costOfGoodsSoldColumn ? data.reduce((sum, row) => {
    const value = Number(row[costOfGoodsSoldColumn]) || 0;
    return sum + value;
  }, 0) : 0;

  const totalOperatingExpenses = operatingExpensesColumn ? data.reduce((sum, row) => {
    const value = Number(row[operatingExpensesColumn]) || 0;
    return sum + value;
  }, 0) : 0;

  // Calculate financial metrics
  const grossProfit = totalRevenue - totalCostOfGoodsSold;
  const netProfit = grossProfit - totalOperatingExpenses;
  const grossProfitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const netProfitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;


  // Generate chart data for revenue/expenses over time - ONLY from real data
  const chartData: ChartData[] = data.slice(0, 12).map((row, index) => ({
    name: dateColumn ? String(row[dateColumn]) : `Period ${index + 1}`,
    income: revenueColumn ? Number(row[revenueColumn]) || 0 : 0,
    expenses: operatingExpensesColumn ? Number(row[operatingExpensesColumn]) || 0 : 0,
    value: 0
  })).filter(item => item.income > 0 || item.expenses > 0); // Only include rows with actual data

  // For now, we'll show neutral changes since we don't have historical data
  // In a real implementation, you'd compare with previous periods
  const metrics: Metric[] = [
    {
      label: 'Total Revenue',
      value: totalRevenue,
      change: 0, // No historical data available
      changeType: 'neutral',
      icon: 'DollarSign',
      format: 'currency'
    },
    {
      label: 'Gross Profit',
      value: grossProfit,
      change: 0, // No historical data available
      changeType: grossProfit > 0 ? 'increase' : 'decrease',
      icon: 'TrendingUp',
      format: 'currency'
    },
    {
      label: 'Net Profit',
      value: netProfit,
      change: 0, // No historical data available
      changeType: netProfit > 0 ? 'increase' : 'decrease',
      icon: 'TrendingUp',
      format: 'currency'
    },
    {
      label: 'Cost of Goods Sold',
      value: totalCostOfGoodsSold,
      change: 0, // No historical data available
      changeType: 'neutral',
      icon: 'Package',
      format: 'currency'
    },
    {
      label: 'Operating Expenses',
      value: totalOperatingExpenses,
      change: 0, // No historical data available
      changeType: 'neutral',
      icon: 'CreditCard',
      format: 'currency'
    },
    {
      label: 'Gross Profit Margin',
      value: grossProfitMargin,
      change: 0, // No historical data available
      changeType: 'neutral',
      icon: 'Percent',
      format: 'percentage'
    }
  ];

  return {
    metrics,
    chartData: {
      incomeExpenses: chartData,
      profitMargin: Math.max(0, Math.min(100, netProfitMargin)),
      budgetProgress: {
        income: Math.min(100, (totalRevenue / (totalRevenue * 1.1)) * 100),
        expenses: Math.min(100, (totalOperatingExpenses / (totalOperatingExpenses * 1.1)) * 100)
      }
    },
    summary: `Analysis complete: ${data.length} records processed. ${revenueColumn ? `Revenue: KSh ${totalRevenue.toLocaleString()}` : 'No revenue column found'}. ${costOfGoodsSoldColumn ? `COGS: KSh ${totalCostOfGoodsSold.toLocaleString()}` : 'No COGS column found'}. ${operatingExpensesColumn ? `Operating Expenses: KSh ${totalOperatingExpenses.toLocaleString()}` : 'No operating expenses column found'}. Net Profit: KSh ${netProfit.toLocaleString()}`
  };
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value).replace(/^/, 'KSh ');
};

export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('en-US').format(value);
};