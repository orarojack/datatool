import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { ChartData } from '../types/data';

interface ChartsProps {
  incomeExpensesData: ChartData[];
  profitMargin: number;
  budgetProgress: { income: number; expenses: number };
}

export const Charts: React.FC<ChartsProps> = ({ 
  incomeExpensesData, 
  profitMargin, 
  budgetProgress 
}) => {
  const COLORS = ['#2563eb', '#14b8a6'];

  const CircularProgress: React.FC<{ percentage: number; color: string; label: string; value: string }> = 
    ({ percentage, color, label, value }) => (
      <div className="flex flex-col items-center">
        <div className="relative w-28 h-28">
          <svg className="w-28 h-28 transform -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="currentColor"
              strokeWidth="6"
              fill="transparent"
              className="text-gray-100"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke={color}
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={`${percentage * 2.51} 251`}
              className="transition-all duration-1000 drop-shadow-sm"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-black text-gray-900">{Math.round(percentage)}%</span>
          </div>
        </div>
        <div className="text-center mt-3">
          <p className="text-sm font-bold text-gray-700">{label}</p>
          <p className="text-xs text-gray-600 font-medium">{value}</p>
        </div>
      </div>
    );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Income and Expenses Chart */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-gray-100/50 lg:col-span-2 hover:shadow-2xl transition-all duration-500">
        <h3 className="text-xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">Income and Expenses</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={incomeExpensesData}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-20" stroke="#e5e7eb" />
            <XAxis 
              dataKey="name" 
              tick={{ fontSize: 12, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              stroke="#6b7280"
            />
            <YAxis 
              tick={{ fontSize: 12, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `KSh ${(value / 1000).toFixed(0)}K`}
              stroke="#6b7280"
            />
            <Tooltip 
              formatter={(value: number) => [`KSh ${value.toLocaleString()}`, '']}
              labelStyle={{ color: '#374151', fontWeight: 600 }}
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 10px 10px -5px rgb(0 0 0 / 0.04)',
                backdropFilter: 'blur(8px)'
              }}
            />
            <Legend wrapperStyle={{ fontWeight: 600 }} />
        <Bar 
          dataKey="income" 
          fill="url(#incomeGradient)" 
          name="Revenue"
          radius={[6, 6, 0, 0]}
        />
        <Bar 
          dataKey="expenses" 
          fill="url(#expensesGradient)" 
          name="Operating Expenses"
          radius={[6, 6, 0, 0]}
        />
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
              <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#0891b2" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Profit Margin */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-gray-100/50 hover:shadow-2xl transition-all duration-500">
        <h3 className="text-xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">Net Profit Margin</h3>
        <div className="flex items-center justify-center">
          <div className="relative w-36 h-36">
            <svg className="w-36 h-36 transform -rotate-90 drop-shadow-lg" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="currentColor"
                strokeWidth="4"
                fill="transparent"
                className="text-gray-100"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="url(#profitGradient)"
                strokeWidth="4"
                fill="transparent"
                strokeDasharray={`${profitMargin * 2.51} 251`}
                className="transition-all duration-1000"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="profitGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-gray-900">{profitMargin.toFixed(1)}%</span>
              <span className="text-xs text-gray-600 font-semibold">Target 12.0%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Progress */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-gray-100/50 hover:shadow-2xl transition-all duration-500">
        <h3 className="text-xl font-bold text-gray-900 mb-8 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">Budget Progress</h3>
        <div className="flex justify-around">
          <CircularProgress
            percentage={budgetProgress.income}
            color="#2563eb"
            label="Income Budget"
            value="KSh 500,000"
          />
          <CircularProgress
            percentage={budgetProgress.expenses}
            color="#ef4444"
            label="Expenses Budget"
            value="KSh 450,000"
          />
        </div>
      </div>
    </div>
  );
};