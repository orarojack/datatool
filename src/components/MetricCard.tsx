import React from 'react';
import { TrendingUp, TrendingDown, Minus, DollarSign, CreditCard, FileText, Banknote } from 'lucide-react';
import { Metric } from '../types/data';
import { formatCurrency, formatPercentage, formatNumber } from '../utils/dataAnalysis';

const iconMap = {
  DollarSign,
  CreditCard,
  TrendingUp,
  FileText,
  Banknote,
};

interface MetricCardProps {
  metric: Metric;
}

export const MetricCard: React.FC<MetricCardProps> = ({ metric }) => {
  const IconComponent = iconMap[metric.icon as keyof typeof iconMap] || DollarSign;
  
  const formatValue = (value: string | number, format?: string) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    switch (format) {
      case 'currency':
        return formatCurrency(numValue);
      case 'percentage':
        return formatPercentage(numValue);
      case 'number':
        return formatNumber(numValue);
      default:
        return value.toString();
    }
  };

  const getTrendIcon = () => {
    switch (metric.changeType) {
      case 'increase':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'decrease':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTrendColor = () => {
    switch (metric.changeType) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100/50 hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 group">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300">
              <IconComponent className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{metric.label}</h3>
          </div>
          
          <div className="mb-4">
            <span className="text-3xl font-black text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">
              {formatValue(metric.value, metric.format)}
            </span>
          </div>
          
          <div className="flex items-center space-x-3 bg-gray-50 rounded-lg px-3 py-2">
            {getTrendIcon()}
            <span className={`text-sm font-bold ${getTrendColor()}`}>
              {Math.abs(metric.change)}%
            </span>
            <span className="text-xs text-gray-600 font-medium">vs previous period</span>
          </div>
        </div>
      </div>
    </div>
  );
};