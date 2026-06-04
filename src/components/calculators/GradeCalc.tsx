import { useState, useEffect } from 'react';
import { BookOpen, RefreshCw, Save, Download, Printer, AlertCircle } from 'lucide-react';
import { getGradeDetails } from '../../utils/academicUtils';
import type { CalculationHistoryItem, GradeResult } from '../../utils/academicUtils';
import { downloadPDFReport, downloadResultSummary } from '../../utils/pdfGenerator';

interface GradeCalcProps {
  onSaveHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onShowToast: (msg: string, type: 'success' | 'info') => void;
}

export default function GradeCalc({ onSaveHistory, onShowToast }: GradeCalcProps) {
  const [marks, setMarks] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<GradeResult | null>(null);

  useEffect(() => {
    if (marks === '') {
      setResult(null);
      setError('');
      return;
    }

    const num = parseFloat(marks);
    if (isNaN(num)) {
      setError('Please enter a valid number');
      setResult(null);
      return;
    }

    if (num < 0 || num > 100) {
      setError('Marks must be between 0 and 100');
      setResult(null);
      return;
    }

    setError('');
    const gradeDetails = getGradeDetails(num);
    setResult(gradeDetails);
  }, [marks]);

  const handleReset = () => {
    setMarks('');
    setResult(null);
    setError('');
  };

  const handleSave = () => {
    if (!result || error) return;
    onSaveHistory({
      calculatorType: 'grade',
      inputs: { marks: parseFloat(marks) },
      outputs: { grade: result.grade, gradePoint: result.point, status: result.status }
    });
    onShowToast('Grade calculation saved to history!', 'success');
  };

  const handlePrint = () => {
    if (!result) return;
    downloadPDFReport({
      title: 'Grade Calculator Report',
      date: new Date().toLocaleDateString(),
      calculatorType: 'grade',
      inputs: { inputMarks: parseFloat(marks) },
      outputs: { grade: result.grade, gradePoint: result.point, status: result.status },
      insights: [
        `For marks score of ${marks}%, the assigned letter grade is "${result.grade}".`,
        `This carries a Grade Point value of ${result.point} on a 10-point scale.`,
        `Your overall classification is: "${result.status}".`
      ]
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadResultSummary({
      title: 'Grade Calculator Summary',
      date: new Date().toLocaleString(),
      calculatorType: 'grade',
      inputs: { marks: parseFloat(marks) },
      outputs: { grade: result.grade, gradePoint: result.point, status: result.status },
      insights: [
        `Marks Score: ${marks}%`,
        `Letter Grade: ${result.grade}`,
        `Grade Point: ${result.point}`,
        `Performance Status: ${result.status}`
      ]
    });
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Input Card */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
              <BookOpen className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Grade Calculator</h2>
            </div>
            <p className="text-xs text-slate-500">Find your grade letter and grade points instantly from your score percentage.</p>

            <div className="space-y-4 pt-2">
              <div>
                <label htmlFor="marks-input" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Marks / Score Percentage</label>
                <input
                  id="marks-input"
                  type="number"
                  placeholder="e.g. 78"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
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
                <BookOpen className="h-10 w-10 opacity-30 stroke-[1.5] mb-2" />
                <p className="text-sm">Input your marks score to evaluate grade metrics.</p>
              </div>
            )}

            {result && !error && (
              <div className="space-y-6 animate-scale-up">
                
                {/* Large Grade Badge */}
                <div className="flex flex-col sm:flex-row items-center sm:space-x-8 space-y-4 sm:space-y-0">
                  <div className={`relative flex items-center justify-center h-28 w-28 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-md ${result.bg}`}>
                    <span className={`text-4xl font-extrabold tracking-tight ${result.color}`}>{result.grade}</span>
                  </div>

                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <span className="inline-block px-3 py-1 text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-full">
                      Grade Points: {result.point} / 10
                    </span>
                    <h4 className="text-xl font-bold text-slate-850 dark:text-slate-100">{result.status}</h4>
                    <p className="text-xs text-slate-400">Standard Academic Grading Scale system</p>
                  </div>
                </div>

                {/* Info Table */}
                <div className="border border-slate-200/50 dark:border-slate-800/50 rounded-xl overflow-hidden text-xs">
                  <div className="bg-slate-50 dark:bg-slate-900/50 grid grid-cols-3 py-2 px-3 font-semibold text-slate-500 dark:text-slate-400">
                    <span>Range</span>
                    <span>Grade Letter</span>
                    <span>Points</span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {[
                      { r: '90 - 100', g: 'O', p: '10' },
                      { r: '80 - 89', g: 'A+', p: '9' },
                      { r: '70 - 79', g: 'A', p: '8' },
                      { r: '60 - 69', g: 'B+', p: '7' },
                      { r: '50 - 59', g: 'B', p: '6' },
                      { r: '40 - 49', g: 'C', p: '5' },
                      { r: 'Below 40', g: 'F', p: '0' },
                    ].map((row, idx) => (
                      <div 
                        key={idx} 
                        className={`grid grid-cols-3 py-2 px-3 ${
                          result.grade === row.g 
                            ? 'bg-blue-500/10 font-bold text-blue-600 dark:text-blue-400' 
                            : 'text-slate-600 dark:text-slate-450'
                        }`}
                      >
                        <span>{row.r}</span>
                        <span>{row.g}</span>
                        <span>{row.p}</span>
                      </div>
                    ))}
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
