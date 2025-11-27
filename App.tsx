import React, { useState } from 'react';
import { Calculator, AlertCircle, RefreshCcw } from 'lucide-react';
import FileUpload from './components/FileUpload';
import AttendanceCard from './components/AttendanceCard';
import { analyzeAttendanceSheet } from './services/geminiService';
import { AttendanceRecord, CalculatedResult } from './types';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CalculatedResult[]>([]);

  // The core formula logic derived from user request:
  // (P / (Total + x)) + OD% = 75%
  // Let Req% = 0.75 - OD%
  // P / (Total + x) = Req%
  // Total + x = P / Req%
  // x = (P / Req%) - Total
  const calculateSkippableClasses = (records: AttendanceRecord[]): CalculatedResult[] => {
    return records.map((record) => {
      const { present, absent, od, odApprovedPercent } = record;
      const totalCurrent = present + absent + od;
      
      // Convert percentages to decimals (75% -> 0.75)
      const targetTotalPercent = 0.75;
      const odPercentDecimal = odApprovedPercent / 100;
      
      const requiredFromPhysicalAttendance = targetTotalPercent - odPercentDecimal;
      
      let skippable = 0;
      let isSafe = true;

      // Handle edge case where OD is already > 75% (unlikely but possible)
      if (requiredFromPhysicalAttendance <= 0) {
        skippable = 999; // Effectively infinite
      } else {
        // x = (P / Req%) - Total
        const projectedTotalClasses = present / requiredFromPhysicalAttendance;
        const x = projectedTotalClasses - totalCurrent;
        
        // If x is positive, we can skip floor(x) classes
        // If x is negative, we are short ceil(abs(x)) classes
        skippable = Math.floor(x);
      }

      // Calculate current actual percentage (Physical Present / Total Slots)
      // Note: The user's image shows a specific formula for "Present %". 
      // Usually it's P / (P+A+OD).
      const currentStats = totalCurrent > 0 ? present / totalCurrent : 0;

      return {
        ...record,
        skippableClasses: skippable,
        isSafe: skippable >= 0,
        currentAttendancePercent: currentStats,
        targetFormulaCheck: requiredFromPhysicalAttendance
      };
    });
  };

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const records = await analyzeAttendanceSheet(file);
      const calculated = calculateSkippableClasses(records);
      setResults(calculated);
    } catch (err: any) {
      setError(err.message || "Failed to analyze the image. Please try again with a clearer image.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Calculator className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Attendance<span className="text-primary">Skipper</span>
            </h1>
          </div>
          {results.length > 0 && (
            <button 
              onClick={handleReset}
              className="flex items-center text-sm font-medium text-slate-600 hover:text-primary transition-colors"
            >
              <RefreshCcw className="w-4 h-4 mr-2" />
              Analyze New
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        
        {/* Intro / Upload Section */}
        {results.length === 0 && (
          <div className="animate-fade-in-up">
            <div className="text-center mb-10 max-w-2xl mx-auto">
              <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl mb-4">
                Calculate your safe zone.
              </h2>
              <p className="text-lg text-slate-600">
                Upload your attendance summary screenshot. We'll extract the data and tell you exactly how many classes you can skip to stay above 75%.
              </p>
              <div className="mt-4 p-3 bg-blue-50 text-blue-800 text-sm rounded-lg inline-block">
                Formula used: (Present / (Total + <span className="font-bold">x</span>)) + OD% = 75%
              </div>
            </div>

            <FileUpload onFileSelect={handleFileSelect} isLoading={loading} />
            
            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-red-700 max-w-2xl mx-auto">
                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 opacity-60">
                <div className="h-32 bg-slate-200 rounded-xl animate-pulse"></div>
                <div className="h-32 bg-slate-200 rounded-xl animate-pulse delay-75"></div>
                <div className="h-32 bg-slate-200 rounded-xl animate-pulse delay-150"></div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {results.length > 0 && (
          <div className="space-y-8 animate-fade-in">
             <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900">Analysis Results</h2>
                <span className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                  {results.length} subjects found
                </span>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((item, index) => (
                  <AttendanceCard key={`${item.subjectCode}-${index}`} data={item} />
                ))}
             </div>

             <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mt-8">
                <h3 className="font-semibold text-slate-900 mb-2">How do we calculate this?</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  We take your current Present hours (P) and calculate the future total classes needed to dilute your attendance down to exactly 75%, accounting for your approved OD percentage.
                  <br className="mb-2"/>
                  If the number is negative, it means your current attendance (plus OD) is already below 75%, and the number shown is how many classes you <strong>must attend</strong> consecutively to recover.
                </p>
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;