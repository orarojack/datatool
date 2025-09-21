export interface DataRow {
  [key: string]: string | number | Date | null;
}

export interface ChartData {
  name: string;
  value: number;
  income?: number;
  expenses?: number;
}

export interface Metric {
  label: string;
  value: string | number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: string;
  format?: 'currency' | 'percentage' | 'number';
}

export interface AnalysisResult {
  metrics: Metric[];
  chartData: {
    incomeExpenses: ChartData[];
    profitMargin: number;
    budgetProgress: {
      income: number;
      expenses: number;
    };
  };
  summary: string;
}