import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
  isAnalyzing?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, isLoading, isAnalyzing = false }) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv']
    },
    multiple: false
  });

  return (
    <div
      {...getRootProps()}
      className={`
        border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
        transition-all duration-500 hover:shadow-2xl hover:scale-[1.02]
        backdrop-blur-sm bg-white/80 border-gray-200
        ${isDragActive 
          ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg' 
          : 'hover:border-blue-400 hover:bg-gradient-to-br hover:from-gray-50 hover:to-blue-50'
        }
        ${isLoading || isAnalyzing ? 'pointer-events-none opacity-50' : ''}
      `}
    >
      <input {...getInputProps()} />
      
      <div className="flex flex-col items-center space-y-4">
        <div className={`
          p-6 rounded-2xl transition-all duration-500 shadow-lg
          ${isDragActive ? 'bg-gradient-to-br from-blue-100 to-indigo-100 shadow-blue-200' : 'bg-gradient-to-br from-gray-100 to-slate-100 shadow-gray-200'}
        `}>
          {isLoading ? (
            <div className="animate-spin w-10 h-10 border-3 border-blue-500 border-t-transparent rounded-full" />
          ) : (
            <FileSpreadsheet className={`w-10 h-10 ${isDragActive ? 'text-blue-600' : 'text-gray-600'}`} />
          )}
        </div>
        
        <div>
          <p className={`text-xl font-bold ${isDragActive ? 'text-blue-700' : 'text-gray-800'}`}>
            {isLoading ? 'Processing file...' : isAnalyzing ? 'AI is analyzing your data...' : isDragActive ? 'Drop your file here' : 'Upload Excel File'}
          </p>
          <p className="text-base text-gray-600 mt-2">
            {isLoading ? 'Please wait while we process your file' : isAnalyzing ? 'Gemini AI is generating insights and metrics' : 'Drag and drop or click to select (.xlsx, .xls, .csv)'}
          </p>
        </div>
        
        {!isLoading && !isAnalyzing && (
          <div className="flex items-center space-x-3 text-sm text-gray-500 bg-gray-50 px-4 py-2 rounded-full">
            <Upload className="w-5 h-5" />
            <span>Max file size: 10MB</span>
          </div>
        )}
      </div>
    </div>
  );
};