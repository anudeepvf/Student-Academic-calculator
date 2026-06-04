import { useState, useEffect } from 'react';
import { Award, Plus, Trash2, RefreshCw, Save, Download, Printer, AlertCircle } from 'lucide-react';
import { calculateCGPA } from '../../utils/academicUtils';
import type { CalculationHistoryItem } from '../../utils/academicUtils';
import { downloadPDFReport, downloadResultSummary } from '../../utils/pdfGenerator';

interface CgpacalcProps {
  onSaveHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onShowToast: (msg: string, type: 'success' | 'info') => void;
}

export default function Cgpacalc({ onSaveHistory, onShowToast }: CgpacalcProps) {
  const [semesters, setSemesters] = useState<string[]>(['', '']); // Start with 2 semesters
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<{ cgpa: number; status: string; color: string } | null>(null);

  useEffect(() => {
    // Check if there's any non-empty semester SGPA
    const hasValues = semesters.some(s => s !== '');
    if (!hasValues) {
      setResult(null);
      setError('');
      return;
    }

    // Check validations
    let hasInvalid = false;
    const numericSemesters: number[] = [];

    for (let i = 0; i < semesters.length; i++) {
      const s = semesters[i];
      if (s === '') continue; // Skip blank inputs during typing

      const val = parseFloat(s);
      if (isNaN(val)) {
        setError(`Semester ${i + 1} SGPA must be a valid number`);
        setResult(null);
        hasInvalid = true;
        break;
      }

      if (val < 0 || val > 10) {
        setError(`Semester ${i + 1} SGPA must be between 0 and 10`);
        setResult(null);
        hasInvalid = true;
        break;
      }
      numericSemesters.push(val);
    }

    if (hasInvalid) return;

    setError('');
    
    if (numericSemesters.length === 0) {
      setResult(null);
      return;
    }

    const calc = calculateCGPA(numericSemesters);
    setResult(calc);
  }, [semesters]);

  const handleAddSemester = () => {
    if (semesters.length >= 12) {
      onShowToast('Maximum 12 semesters allowed', 'info');
      return;
    }
    setSemesters([...semesters, '']);
  };

  const handleRemoveSemester = (index: number) => {
    if (semesters.length <= 1) {
      onShowToast('At least one semester required', 'info');
      return;
    }
    const updated = semesters.filter((_, idx) => idx !== index);
    setSemesters(updated);
  };

  const handleSgpaChange = (index: number, val: string) => {
    const updated = [...semesters];
    updated[index] = val;
    setSemesters(updated);
  };

  const handleReset = () => {
    setSemesters(['', '']);
    setResult(null);
    setError('');
  };

  const handleSave = () => {
    if (!result || error) return;
    const sgpas = semesters.filter(s => s !== '').map(s => parseFloat(s));
    onSaveHistory({
      calculatorType: 'cgpa',
      inputs: { semesterSgpas: sgpas, totalSemesters: sgpas.length },
      outputs: { cgpa: result.cgpa, status: result.status }
    });
    onShowToast('CGPA calculation saved to history!', 'success');
  };

  const handlePrint = () => {
    if (!result) return;
    const sgpas = semesters.filter(s => s !== '').map(s => parseFloat(s));
    downloadPDFReport({
      title: 'CGPA Calculator Report',
      date: new Date().toLocaleDateString(),
      calculatorType: 'cgpa',
      inputs: { semesterSgpas: sgpas },
      outputs: { cgpa: result.cgpa, status: result.status },
      insights: [
        `You inputted ${sgpas.length} semester SGPA grades.`,
        `Calculated CGPA: ${result.cgpa} / 10.0`,
        `Performance Status: "${result.status}"`
      ]
    });
  };

  const handleDownload = () => {
    if (!result) return;
    const sgpas = semesters.filter(s => s !== '').map(s => parseFloat(s));
    downloadResultSummary({
      title: 'CGPA Calculator Summary',
      date: new Date().toLocaleString(),
      calculatorType: 'cgpa',
      inputs: { semesterSgpas: sgpas },
      outputs: { cgpa: result.cgpa, status: result.status },
      insights: [
        `Semesters recorded: ${sgpas.join(', ')}`,
        `Overall CGPA: ${result.cgpa}`,
        `Academic classification: ${result.status}`
      ]
    });
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Dynamic Inputs Card */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
              <Award className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">CGPA Calculator</h2>
            </div>
            <p className="text-xs text-slate-500">Calculate Cumulative Grade Point Average by adding semester-wise SGPA scores.</p>

            {/* Semester Rows */}
            <div className="space-y-3 pt-2 max-h-[300px] overflow-y-auto pr-1">
              {semesters.map((sgpa, idx) => (
                <div key={idx} className="flex items-center space-x-2 animate-slide-down">
                  <div className="flex-1">
                    <label htmlFor={`sgpa-${idx}`} className="sr-only">Semester {idx + 1} SGPA</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3 text-xs font-semibold text-slate-400">Sem {idx + 1}</span>
                      <input
                        id={`sgpa-${idx}`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        placeholder="SGPA (e.g. 8.5)"
                        value={sgpa}
                        onChange={(e) => handleSgpaChange(idx, e.target.value)}
                        className="glass-input w-full rounded-xl pl-16 pr-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleRemoveSemester(idx)}
                    className="p-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-colors cursor-pointer"
                    title="Remove Semester"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={handleAddSemester}
              className="w-full flex items-center justify-center space-x-1.5 border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:text-blue-500 py-2.5 rounded-xl text-xs font-semibold text-slate-500 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Semester Row</span>
            </button>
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
                <Award className="h-10 w-10 opacity-30 stroke-[1.5] mb-2" />
                <p className="text-sm">Input at least one Semester SGPA to compute CGPA.</p>
              </div>
            )}

            {result && !error && (
              <div className="space-y-6 animate-scale-up">
                
                {/* Score Circle */}
                <div className="flex flex-col sm:flex-row items-center sm:space-x-8 space-y-4 sm:space-y-0">
                  <div className="relative flex items-center justify-center h-28 w-28 rounded-full border-4 border-indigo-500/10 dark:border-indigo-500/25">
                    <div className="text-center">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">{result.cgpa}</span>
                      <p className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider">CGPA</p>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <span className="inline-block px-3 py-1 text-xs font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-full">
                      Scale: 10.0
                    </span>
                    <h4 className={`text-xl font-bold ${result.color}`}>{result.status}</h4>
                    <p className="text-xs text-slate-400">Formula: Sum of SGPA / Number of semesters</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Performance Progress Bar</span>
                    <span>{result.cgpa} / 10.0</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, Math.max(0, result.cgpa * 10))}%` }}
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
