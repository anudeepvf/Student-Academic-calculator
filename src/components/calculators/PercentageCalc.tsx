import { useState, useEffect } from 'react';
import { Percent, RefreshCw, Save, Download, Printer, AlertCircle } from 'lucide-react';
import { calculatePercentage } from '../../utils/academicUtils';
import type { CalculationHistoryItem } from '../../utils/academicUtils';
import { downloadPDFReport, downloadResultSummary } from '../../utils/pdfGenerator';

interface PercentageCalcProps {
  onSaveHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onShowToast: (msg: string, type: 'success' | 'info') => void;
}

export default function PercentageCalc({ onSaveHistory, onShowToast }: PercentageCalcProps) {
  const [obtained, setObtained] = useState<string>('');
  const [total, setTotal] = useState<string>('');
  
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<{ percentage: number; gradeDetails: any } | null>(null);

  useEffect(() => {
    const obtNum = parseFloat(obtained);
    const totNum = parseFloat(total);

    if (obtained === '' || total === '') {
      setResult(null);
      setError('');
      return;
    }

    if (isNaN(obtNum) || isNaN(totNum)) {
      setError('Please enter valid numeric values');
      setResult(null);
      return;
    }

    if (obtNum < 0 || totNum < 0) {
      setError('Marks cannot be negative');
      setResult(null);
      return;
    }

    if (obtNum > totNum) {
      setError('Obtained marks cannot exceed total marks');
      setResult(null);
      return;
    }

    if (totNum === 0) {
      setError('Total marks must be greater than zero');
      setResult(null);
      return;
    }

    setError('');
    const calc = calculatePercentage(obtNum, totNum);
    setResult(calc);
  }, [obtained, total]);

  const handleReset = () => {
    setObtained('');
    setTotal('');
    setResult(null);
    setError('');
  };

  const handleSave = () => {
    if (!result || error) return;
    onSaveHistory({
      calculatorType: 'percentage',
      inputs: { obtainedMarks: parseFloat(obtained), totalMarks: parseFloat(total) },
      outputs: { percentage: result.percentage, grade: result.gradeDetails.grade, status: result.gradeDetails.status }
    });
    onShowToast('Percentage calculation saved to history!', 'success');
  };

  const handlePrint = () => {
    if (!result) return;
    downloadPDFReport({
      title: 'Percentage Calculator Report',
      date: new Date().toLocaleDateString(),
      calculatorType: 'percentage',
      inputs: { obtainedMarks: parseFloat(obtained), totalMarks: parseFloat(total) },
      outputs: { percentage: `${result.percentage}%`, grade: result.gradeDetails.grade, status: result.gradeDetails.status },
      insights: [
        `You scored ${obtained} out of ${total} marks.`,
        `This corresponds to a percentage of ${result.percentage}%.`,
        `Based on our grading system, your performance status is "${result.gradeDetails.status}" with letter grade "${result.gradeDetails.grade}".`
      ]
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadResultSummary({
      title: 'Percentage Calculator Summary',
      date: new Date().toLocaleString(),
      calculatorType: 'percentage',
      inputs: { obtainedMarks: parseFloat(obtained), totalMarks: parseFloat(total) },
      outputs: { percentage: `${result.percentage}%`, grade: result.gradeDetails.grade, status: result.gradeDetails.status },
      insights: [
        `Obtained: ${obtained} / Total: ${total}`,
        `Percentage: ${result.percentage}%`,
        `Grade: ${result.gradeDetails.grade} (${result.gradeDetails.status})`
      ]
    });
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Input Card */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
              <Percent className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Percentage Calculator</h2>
            </div>
            <p className="text-xs text-slate-500">Calculate percentage and letter grade from total and obtained marks.</p>

            <div className="space-y-4 pt-2">
              <div>
                <label htmlFor="obtained-marks" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Obtained Marks</label>
                <input
                  id="obtained-marks"
                  type="number"
                  placeholder="e.g. 85"
                  value={obtained}
                  onChange={(e) => setObtained(e.target.value)}
                  className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="total-marks" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Total Marks</label>
                <input
                  id="total-marks"
                  type="number"
                  placeholder="e.g. 100"
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center space-x-1 text-slate-500 hover:text-slate-800 dark:hover:text-white border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-900 py-3 rounded-xl text-sm transition-all cursor-pointer font-medium"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reset Values</span>
            </button>
          </div>
        </div>

        {/* Results Card */}
        <div className="lg:col-span-3 glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Calculation Output</h3>

            {error && (
              <div className="flex items-start space-x-2 text-rose-600 bg-rose-500/10 p-4 rounded-xl">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            {!result && !error && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <Percent className="h-10 w-10 opacity-30 stroke-[1.5] mb-2" />
                <p className="text-sm">Enter obtained and total marks to see metrics.</p>
              </div>
            )}

            {result && !error && (
              <div className="space-y-6 animate-scale-up">
                
                {/* Score Circle & Metrics */}
                <div className="flex flex-col sm:flex-row items-center sm:space-x-8 space-y-4 sm:space-y-0">
                  <div className="relative flex items-center justify-center h-28 w-28 rounded-full border-4 border-blue-500/10 dark:border-blue-500/25">
                    <div className="text-center">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">{result.percentage}%</span>
                      <p className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider">Score</p>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full ${result.gradeDetails.bg} ${result.gradeDetails.color}`}>
                      Grade: {result.gradeDetails.grade}
                    </span>
                    <h4 className="text-xl font-bold text-slate-800 dark:text-slate-100">{result.gradeDetails.status}</h4>
                    <p className="text-xs text-slate-400">Formula: (Obtained Marks / Total Marks) × 100</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Performance Progress Bar</span>
                    <span>{result.percentage}%</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, Math.max(0, result.percentage))}%` }}
                    />
                  </div>
                </div>

              </div>
            )}
          </div>

          {result && !error && (
            <div className="grid grid-cols-3 gap-2 pt-6">
              <button
                onClick={handleSave}
                className="flex items-center justify-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold py-3 px-2 rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span className="hidden sm:inline">Save</span>
              </button>

              <button
                onClick={handleDownload}
                className="flex items-center justify-center space-x-1 bg-slate-800 hover:bg-slate-700 text-white text-xs sm:text-sm font-semibold py-3 px-2 rounded-xl transition-all cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Summary</span>
              </button>

              <button
                onClick={handlePrint}
                className="flex items-center justify-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold py-3 px-2 rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span className="hidden sm:inline">PDF Report</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
