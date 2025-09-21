import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { AIInsights } from './components/AIInsights';
import { analyzeData } from './utils/dataAnalysis';
import { DataRow, AnalysisResult } from './types/data';
import { AIAnalysisResult } from './services/geminiService';
import { BarChart3, FileSpreadsheet } from 'lucide-react';

function App() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [aiInsights, setAiInsights] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      
      // Get the first worksheet
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      
      // Convert to JSON
      const jsonData: DataRow[] = XLSX.utils.sheet_to_json(worksheet, { 
        header: 1,
        defval: null 
      }).slice(1) as DataRow[]; // Remove header row

      // Convert array format to object format
      const headerRow = XLSX.utils.sheet_to_json(worksheet, { header: 1 })[0] as string[];
      const formattedData: DataRow[] = jsonData.map(row => {
        const obj: DataRow = {};
        headerRow.forEach((header, index) => {
          obj[header] = (row as any[])[index] ?? null;
        });
        return obj;
      }).filter(row => Object.values(row).some(val => val !== null && val !== ''));


      // AI-First Analysis: Let Gemini AI analyze the data and generate all metrics
      setIsAnalyzing(true);
      try {
        const { geminiService } = await import('./services/geminiService');
        
        // AI analyzes the raw data and generates all financial metrics
        const aiResult = await geminiService.analyzeFinancialData(formattedData);
        setAiInsights(aiResult);
        
        // Convert AI result to dashboard format
        const result = geminiService.convertToAnalysisResult(aiResult);
        setAnalysisResult(result);
        
      } catch (aiError) {
        console.warn('Gemini AI analysis failed, using fallback:', aiError);
        // Fallback to basic analysis if AI fails
        const result = await analyzeData(formattedData);
        setAnalysisResult(result);
      } finally {
        setIsAnalyzing(false);
      }

    } catch (err) {
      console.error('Error processing file:', err);
      setError('Error processing file. Please ensure it\'s a valid Excel or CSV file.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetAnalysis = () => {
    setAnalysisResult(null);
    setAiInsights(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!analysisResult ? (
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="text-center mb-12">
              <div className="flex items-center justify-center mb-4">
                <div className="p-6 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-3xl shadow-2xl">
                  <BarChart3 className="w-12 h-12 text-blue-600" />
                </div>
              </div>
            <h1 className="text-5xl font-black text-gray-900 mb-4 bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
              AI-Powered Financial Analysis
            </h1>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto font-medium leading-relaxed">
              Upload your Excel file and get AI-powered financial insights with professional analysis
            </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="text-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl w-fit mx-auto mb-4">
                  <FileSpreadsheet className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">Excel Support</h3>
                <p className="text-sm text-gray-600 font-medium">.xlsx, .xls, .csv files</p>
              </div>
                <div className="text-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                  <div className="p-4 bg-gradient-to-br from-purple-50 to-violet-100 rounded-2xl w-fit mx-auto mb-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">AI Analysis</h3>
                  <p className="text-sm text-gray-600 font-medium">Gemini AI powered insights</p>
                </div>
                <div className="text-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                  <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl w-fit mx-auto mb-4">
                    <BarChart3 className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">Smart Reports</h3>
                  <p className="text-sm text-gray-600 font-medium">AI-generated visualizations</p>
                </div>
            </div>

            {/* File Upload */}
            <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} isAnalyzing={isAnalyzing} />

            {/* Error Display */}
            {error && (
              <div className="mt-8 p-6 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-2xl shadow-lg">
                <p className="text-red-800 font-semibold">{error}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Main Dashboard - Takes 2/3 of the width on large screens */}
            <div className="xl:col-span-2 space-y-6">
              {/* Navigation */}
              <div className="flex justify-end">
                <button
                  onClick={resetAnalysis}
                  className="inline-flex items-center px-6 py-3 text-sm font-bold text-gray-700 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-2xl hover:bg-white hover:shadow-xl hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  <FileSpreadsheet className="w-5 h-5 mr-3" />
                  Upload New File
                </button>
              </div>

              {/* Dashboard */}
              <Dashboard analysisResult={analysisResult} />
            </div>

            {/* AI Insights Sidebar - Takes 1/3 of the width on large screens */}
            {aiInsights && (
              <div className="xl:col-span-1">
                <div className="sticky top-8">
                  <AIInsights insights={aiInsights} isLoading={isAnalyzing} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;