import { useState, useEffect } from 'react';
import { Target, RefreshCw, Save, Download, Printer, AlertCircle, HelpCircle } from 'lucide-react';
import { predictFinalMarks } from '../../utils/academicUtils';
import type { CalculationHistoryItem, PredictionResult } from '../../utils/academicUtils';
import { downloadPDFReport, downloadResultSummary } from '../../utils/pdfGenerator';

interface PredictionCalcProps {
  onSaveHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onShowToast: (msg: string, type: 'success' | 'info') => void;
}

export default function PredictionCalc({ onSaveHistory, onShowToast }: PredictionCalcProps) {
  const [internals, setInternals] = useState<string>('');
  const [assignments, setAssignments] = useState<string>('');
  const [target, setTarget] = useState<string>('');
  
  // Custom limits to make this premium and adjustable
  const [maxInternals, setMaxInternals] = useState<number>(30);
  const [maxAssignments, setMaxAssignments] = useState<number>(20);
  const [maxFinal, setMaxFinal] = useState<number>(50);

  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<PredictionResult | null>(null);

  useEffect(() => {
    if (internals === '' || assignments === '' || target === '') {
      setResult(null);
      setError('');
      return;
    }

    const intNum = parseFloat(internals);
    const assignNum = parseFloat(assignments);
    const targetNum = parseFloat(target);

    if (isNaN(intNum) || isNaN(assignNum) || isNaN(targetNum)) {
      setError('Please enter valid numeric inputs');
      setResult(null);
      return;
    }

    if (intNum < 0 || assignNum < 0 || targetNum < 0) {
      setError('Inputs cannot be negative');
      setResult(null);
      return;
    }

    if (intNum > maxInternals) {
      setError(`Internal marks cannot exceed maximum of ${maxInternals}`);
      setResult(null);
      return;
    }

    if (assignNum > maxAssignments) {
      setError(`Assignment marks cannot exceed maximum of ${maxAssignments}`);
      setResult(null);
      return;
    }

    if (targetNum > 100) {
      setError('Target percentage cannot exceed 100%');
      setResult(null);
      return;
    }

    setError('');
    const calc = predictFinalMarks(intNum, assignNum, maxInternals, maxAssignments, maxFinal, targetNum);
    setResult(calc);
  }, [internals, assignments, target, maxInternals, maxAssignments, maxFinal]);

  const handleReset = () => {
    setInternals('');
    setAssignments('');
    setTarget('');
    setMaxInternals(30);
    setMaxAssignments(20);
    setMaxFinal(50);
    setResult(null);
    setError('');
  };

  const handleSave = () => {
    if (!result || error) return;
    onSaveHistory({
      calculatorType: 'prediction',
      inputs: { 
        internalMarks: parseFloat(internals), 
        assignmentMarks: parseFloat(assignments),
        targetPercentage: parseFloat(target)
      },
      outputs: { 
        requiredFinalMarks: result.requiredFinalMarks, 
        successProbability: result.successProbability, 
        isPossible: result.isPossible 
      }
    });
    onShowToast('Result prediction saved to history!', 'success');
  };

  const handlePrint = () => {
    if (!result) return;
    downloadPDFReport({
      title: 'Result Prediction Report',
      date: new Date().toLocaleDateString(),
      calculatorType: 'prediction',
      inputs: { 
        internalScore: `${internals} / ${maxInternals}`, 
        assignmentScore: `${assignments} / ${maxAssignments}`,
        targetPercentage: `${target}%`
      },
      outputs: { 
        requiredMarksInFinal: `${result.requiredFinalMarks} / ${maxFinal}`, 
        successProbability: `${result.successProbability}%`, 
        feasibility: result.isPossible ? 'Achievable' : 'Unachievable'
      },
      insights: [
        `Current Term assessment total: ${parseFloat(internals) + parseFloat(assignments)} marks out of ${maxInternals + maxAssignments}.`,
        `To reach your target of ${target}%, you must score at least ${result.requiredFinalMarks} out of ${maxFinal} in the final written exam.`,
        `Based on this required score, your success probability rating is: ${result.successProbability}%.`,
        `Advice: ${result.recommendation}`
      ]
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadResultSummary({
      title: 'Result Prediction Summary',
      date: new Date().toLocaleString(),
      calculatorType: 'prediction',
      inputs: { 
        internals: parseFloat(internals), 
        assignments: parseFloat(assignments), 
        target: parseFloat(target) 
      },
      outputs: { 
        requiredFinal: result.requiredFinalMarks, 
        probability: result.successProbability, 
        possible: result.isPossible 
      },
      insights: [
        `Target Percentage: ${target}%`,
        `Required Final Marks: ${result.requiredFinalMarks} / ${maxFinal}`,
        `Success probability: ${result.successProbability}%`,
        `Recommendation: ${result.recommendation}`
      ]
    });
  };

  const getStatusColor = (status: PredictionResult['status']) => {
    switch (status) {
      case 'excellent': return 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10';
      case 'possible': return 'text-blue-600 dark:text-blue-400 bg-blue-500/10';
      case 'difficult': return 'text-amber-600 dark:text-amber-400 bg-amber-500/10';
      case 'impossible': return 'text-rose-600 dark:text-rose-400 bg-rose-500/10';
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Input Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                <Target className="h-5 w-5" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Result Prediction</h2>
              </div>
              <p className="text-xs text-slate-500">Predict final exam scores needed to reach a target course percentage.</p>

              <div className="space-y-4 pt-2">
                <div>
                  <label htmlFor="predict-internals" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Internal Marks ({internals || 0} / {maxInternals})
                  </label>
                  <input
                    id="predict-internals"
                    type="number"
                    placeholder="e.g. 24"
                    value={internals}
                    onChange={(e) => setInternals(e.target.value)}
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="predict-assignments" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Assignment Marks ({assignments || 0} / {maxAssignments})
                  </label>
                  <input
                    id="predict-assignments"
                    type="number"
                    placeholder="e.g. 15"
                    value={assignments}
                    onChange={(e) => setAssignments(e.target.value)}
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="predict-target" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Target Percentage (%)
                  </label>
                  <input
                    id="predict-target"
                    type="number"
                    placeholder="e.g. 75"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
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
                <span>Reset Fields</span>
              </button>
            </div>
          </div>

          {/* Config Setup */}
          <div className="glass-card rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/50 shadow-sm text-xs">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center space-x-1">
              <HelpCircle className="h-4 w-4 text-slate-400" />
              <span>Weight Configurations</span>
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="max-internals-config" className="block text-[10px] text-slate-450 uppercase mb-1">Max Int</label>
                <input
                  id="max-internals-config"
                  type="number"
                  value={maxInternals}
                  onChange={(e) => setMaxInternals(Math.max(1, parseInt(e.target.value) || 0))}
                  className="glass-input w-full rounded-lg px-2 py-1.5 text-center font-semibold"
                />
              </div>
              <div>
                <label htmlFor="max-assignments-config" className="block text-[10px] text-slate-450 uppercase mb-1">Max Assign</label>
                <input
                  id="max-assignments-config"
                  type="number"
                  value={maxAssignments}
                  onChange={(e) => setMaxAssignments(Math.max(1, parseInt(e.target.value) || 0))}
                  className="glass-input w-full rounded-lg px-2 py-1.5 text-center font-semibold"
                />
              </div>
              <div>
                <label htmlFor="max-final-config" className="block text-[10px] text-slate-450 uppercase mb-1">Max Final</label>
                <input
                  id="max-final-config"
                  type="number"
                  value={maxFinal}
                  onChange={(e) => setMaxFinal(Math.max(1, parseInt(e.target.value) || 0))}
                  className="glass-input w-full rounded-lg px-2 py-1.5 text-center font-semibold"
                />
              </div>
            </div>
            <p className="text-[10px] text-slate-450 mt-2 text-center">Total course value: {maxInternals + maxAssignments + maxFinal} marks</p>
          </div>
        </div>

        {/* Results Card */}
        <div className="lg:col-span-3 glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Prediction Output</h3>

            {error && (
              <div className="flex items-start space-x-2 text-rose-600 bg-rose-500/10 p-4 rounded-xl">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            {!result && !error && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <Target className="h-10 w-10 opacity-30 stroke-[1.5] mb-2" />
                <p className="text-sm">Input your assessment scores and target to see calculations.</p>
              </div>
            )}

            {result && !error && (
              <div className="space-y-6 animate-scale-up">
                
                {/* Score Circular Success Indicator */}
                <div className="flex flex-col sm:flex-row items-center sm:space-x-8 space-y-4 sm:space-y-0">
                  <div className="relative flex items-center justify-center h-28 w-28 rounded-full border-4 border-slate-200 dark:border-slate-800">
                    <div className="text-center">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">{result.successProbability}%</span>
                      <p className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider">Probability</p>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full ${getStatusColor(result.status)}`}>
                      {result.status.toUpperCase()} LIKELIHOOD
                    </span>
                    <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                      Required final score: <span className="text-blue-600 dark:text-blue-400 font-extrabold">{result.requiredFinalMarks}</span> / {maxFinal}
                    </h4>
                    <p className="text-xs text-slate-400">Final exam target weight: {Math.round((maxFinal / (maxInternals + maxAssignments + maxFinal)) * 100)}% of total course.</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Final Marks Needed Ratio ({result.requiredFinalMarks} / {maxFinal})</span>
                    <span>{Math.round((result.requiredFinalMarks / maxFinal) * 100)}%</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${result.isPossible ? 'bg-blue-600' : 'bg-rose-600'}`} 
                      style={{ width: `${Math.min(100, Math.max(0, (result.requiredFinalMarks / maxFinal) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Recommendation Block */}
                <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-xl text-xs space-y-2">
                  <p className="font-semibold text-slate-700 dark:text-slate-350">Academic Performance Recommendation:</p>
                  <p className="text-slate-500 leading-relaxed">{result.recommendation}</p>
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
