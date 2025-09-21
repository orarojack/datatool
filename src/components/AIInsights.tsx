import React from 'react';
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Target, Shield, BarChart3 } from 'lucide-react';
import { AIAnalysisResult } from '../services/geminiService';

interface AIInsightsProps {
  insights: AIAnalysisResult;
  isLoading: boolean;
}

export const AIInsights: React.FC<AIInsightsProps> = ({ insights, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-gray-100/50">
        <div className="flex items-center space-x-4 mb-6">
          <div className="p-3 bg-gradient-to-br from-purple-50 to-violet-100 rounded-xl">
            <Brain className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">
              AI Financial Analysis
            </h2>
            <p className="text-sm text-gray-600 font-medium">Based on your uploaded Excel file</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          <span className="ml-4 text-lg font-medium text-gray-700">Analyzing your data...</span>
        </div>
      </div>
    );
  }

  if (!insights) {
    return null;
  }

  const getHealthColor = (health: string) => {
    switch (health.toLowerCase()) {
      case 'excellent': return 'text-green-600 bg-green-50';
      case 'good': return 'text-blue-600 bg-blue-50';
      case 'fair': return 'text-yellow-600 bg-yellow-50';
      case 'poor': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getHealthIcon = (health: string) => {
    switch (health.toLowerCase()) {
      case 'excellent': return <TrendingUp className="w-5 h-5" />;
      case 'good': return <BarChart3 className="w-5 h-5" />;
      case 'fair': return <AlertTriangle className="w-5 h-5" />;
      case 'poor': return <AlertTriangle className="w-5 h-5" />;
      default: return <BarChart3 className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* AI Analysis Header */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-gray-100/50">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-purple-50 to-violet-100 rounded-xl">
            <Brain className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">
              AI Analysis
            </h2>
            <p className="text-xs text-gray-600 font-medium">Based on your Excel file</p>
          </div>
        </div>
        
        {/* Summary */}
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Summary</h3>
          <p className="text-sm text-gray-700 leading-relaxed">{insights.summary}</p>
        </div>

        {/* Financial Health */}
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Financial Health</h3>
          <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-full text-sm ${getHealthColor(insights.financialHealth)}`}>
            {getHealthIcon(insights.financialHealth)}
            <span className="font-medium capitalize">{insights.financialHealth}</span>
            <span className="text-xs opacity-75">({insights.confidence}%)</span>
          </div>
        </div>
      </div>

      {/* Key Findings */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-gray-100/50">
        <div className="flex items-center space-x-2 mb-4">
          <div className="p-1.5 bg-gradient-to-br from-blue-50 to-cyan-100 rounded-lg">
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Key Findings</h3>
        </div>
        <div className="space-y-2">
          {insights.keyFindings.map((finding, index) => (
            <div key={index} className="flex items-start space-x-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-gray-700">{finding}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-gray-100/50">
        <div className="flex items-center space-x-2 mb-4">
          <div className="p-1.5 bg-gradient-to-br from-green-50 to-emerald-100 rounded-lg">
            <Lightbulb className="w-4 h-4 text-green-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Recommendations</h3>
        </div>
        <div className="space-y-2">
          {insights.recommendations.map((recommendation, index) => (
            <div key={index} className="flex items-start space-x-2">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-gray-700">{recommendation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Risk Factors */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-gray-100/50">
        <div className="flex items-center space-x-2 mb-4">
          <div className="p-1.5 bg-gradient-to-br from-red-50 to-rose-100 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Risk Factors</h3>
        </div>
        <div className="space-y-2">
          {insights.riskFactors.map((risk, index) => (
            <div key={index} className="flex items-start space-x-2">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-gray-700">{risk}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Opportunities */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-gray-100/50">
        <div className="flex items-center space-x-2 mb-4">
          <div className="p-1.5 bg-gradient-to-br from-purple-50 to-violet-100 rounded-lg">
            <Target className="w-4 h-4 text-purple-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Opportunities</h3>
        </div>
        <div className="space-y-2">
          {insights.opportunities.map((opportunity, index) => (
            <div key={index} className="flex items-start space-x-2">
              <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-gray-700">{opportunity}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
