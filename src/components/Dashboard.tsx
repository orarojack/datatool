import React from 'react';
import { AnalysisResult } from '../types/data';
import { MetricCard } from './MetricCard';
import { Charts } from './Charts';
import { BarChart3, PieChart, TrendingUp } from 'lucide-react';

interface DashboardProps {
  analysisResult: AnalysisResult;
}

export const Dashboard: React.FC<DashboardProps> = ({ analysisResult }) => {
  const { metrics, chartData, summary } = analysisResult;

  // Split metrics into main and secondary for better layout
  const mainMetrics = metrics.slice(0, 3);
  const secondaryMetrics = metrics.slice(3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-gray-100/50">
        <div>
          <h1 className="text-3xl font-black text-gray-900 bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
            Financial Dashboard
          </h1>
          <p className="text-gray-700 mt-1 font-medium text-sm">{summary}</p>
          <p className="text-xs text-gray-600 mt-1">📁 Data from your uploaded Excel file</p>
        </div>
        <div className="flex items-center space-x-2 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 px-4 py-2 rounded-xl shadow-lg border border-green-200">
          <TrendingUp className="w-4 h-4" />
          <span className="text-xs font-bold">Analysis Complete</span>
        </div>
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {mainMetrics.map((metric, index) => (
          <MetricCard key={index} metric={metric} />
        ))}
      </div>

      {/* Secondary Metrics */}
      {secondaryMetrics.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {secondaryMetrics.map((metric, index) => (
            <MetricCard key={`secondary-${index}`} metric={metric} />
          ))}
        </div>
      )}

      {/* Charts Section */}
      <div>
        <div className="flex items-center space-x-3 mb-4 bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-gray-100/50">
          <div className="p-2 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg">
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">Revenue & Expenses</h2>
        </div>
        <Charts 
          incomeExpensesData={chartData.incomeExpenses}
          profitMargin={chartData.profitMargin}
          budgetProgress={chartData.budgetProgress}
        />
      </div>

      {/* Additional Ratios */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-gray-100/50 hover:shadow-2xl hover:scale-[1.02] transition-all duration-500">
          <h3 className="text-xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">Quick Ratio</h3>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-4xl font-black text-teal-600">1.02</span>
              <p className="text-sm text-gray-600 mt-2 font-semibold">1 or higher</p>
              <p className="text-xs text-gray-500 font-medium">Quick Ratio Target</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-teal-50 to-cyan-100 rounded-2xl shadow-lg">
              <PieChart className="w-10 h-10 text-teal-600" />
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-gray-100/50 hover:shadow-2xl hover:scale-[1.02] transition-all duration-500">
          <h3 className="text-xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">Current Ratio</h3>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-4xl font-black text-blue-600">3.02</span>
              <p className="text-sm text-gray-600 mt-2 font-semibold">3 or higher</p>
              <p className="text-xs text-gray-500 font-medium">Current Ratio Target</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl shadow-lg">
              <TrendingUp className="w-10 h-10 text-blue-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};