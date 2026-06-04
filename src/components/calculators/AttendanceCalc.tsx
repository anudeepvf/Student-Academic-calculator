import { useState, useEffect } from 'react';
import { Calendar, RefreshCw, Save, Download, Printer, AlertCircle } from 'lucide-react';
import { calculateAttendance } from '../../utils/academicUtils';
import type { CalculationHistoryItem, AttendanceResult } from '../../utils/academicUtils';
import { downloadPDFReport, downloadResultSummary } from '../../utils/pdfGenerator';

interface AttendanceCalcProps {
  onSaveHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onShowToast: (msg: string, type: 'success' | 'info') => void;
}

export default function AttendanceCalc({ onSaveHistory, onShowToast }: AttendanceCalcProps) {
  const [conducted, setConducted] = useState<string>('');
  const [attended, setAttended] = useState<string>('');
  
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<AttendanceResult | null>(null);

  useEffect(() => {
    if (conducted === '' || attended === '') {
      setResult(null);
      setError('');
      return;
    }

    const condNum = parseInt(conducted);
    const attNum = parseInt(attended);

    if (isNaN(condNum) || isNaN(attNum)) {
      setError('Please enter valid integer scores');
      setResult(null);
      return;
    }

    if (condNum < 0 || attNum < 0) {
      setError('Class values cannot be negative');
      setResult(null);
      return;
    }

    if (attNum > condNum) {
      setError('Classes attended cannot exceed total classes conducted');
      setResult(null);
      return;
    }

    if (condNum === 0) {
      setError('Conducted classes must be greater than zero');
      setResult(null);
      return;
    }

    setError('');
    const calc = calculateAttendance(attNum, condNum);
    setResult(calc);
  }, [conducted, attended]);

  const handleReset = () => {
    setConducted('');
    setAttended('');
    setResult(null);
    setError('');
  };

  const handleSave = () => {
    if (!result || error) return;
    onSaveHistory({
      calculatorType: 'attendance',
      inputs: { classesConducted: parseInt(conducted), classesAttended: parseInt(attended) },
      outputs: { attendancePercentage: result.percentage, eligible: result.eligible }
    });
    onShowToast('Attendance metrics saved to history!', 'success');
  };

  const handlePrint = () => {
    if (!result) return;
    downloadPDFReport({
      title: 'Attendance Calculator Report',
      date: new Date().toLocaleDateString(),
      calculatorType: 'attendance',
      inputs: { classesConducted: parseInt(conducted), classesAttended: parseInt(attended) },
      outputs: { 
        attendancePercentage: `${result.percentage}%`, 
        eligibilityStatus: result.eligible ? 'ELIGIBLE (>=75%)' : 'NOT ELIGIBLE (<75%)',
        classesToAttendStreak: result.classesToAttend,
        classesCanMissSafeStreak: result.classesCanMiss
      },
      insights: [
        `You attended ${attended} out of ${conducted} conducted classes.`,
        `This represents an attendance rate of ${result.percentage}%.`,
        result.eligible 
          ? `Your attendance is above the 75% requirement. You can safely miss up to ${result.classesCanMiss} upcoming classes without falling below 75%.`
          : `Your attendance is below the 75% requirement. You must attend the next ${result.classesToAttend} consecutive classes to raise your rate back to 75%.`
      ]
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadResultSummary({
      title: 'Attendance Calculator Summary',
      date: new Date().toLocaleString(),
      calculatorType: 'attendance',
      inputs: { conducted: parseInt(conducted), attended: parseInt(attended) },
      outputs: { attendance: `${result.percentage}%`, eligible: result.eligible },
      insights: [
        `Conducted: ${conducted} / Attended: ${attended}`,
        `Attendance: ${result.percentage}%`,
        `Status: ${result.eligible ? 'Eligible' : 'Ineligible'}`,
        result.eligible ? `Safe to miss: ${result.classesCanMiss}` : `Must attend streak: ${result.classesToAttend}`
      ]
    });
  };

  // SVG Progress Ring Circle calculations
  const radius = 45;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const percentageFilled = result ? Math.min(100, result.percentage) : 0;
  const strokeDashoffset = circumference - (percentageFilled / 100) * circumference;

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Input Card */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
              <Calendar className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Attendance Suite</h2>
            </div>
            <p className="text-xs text-slate-500">Analyze attendance rates and calculate eligibility streaks for your classes.</p>

            <div className="space-y-4 pt-2">
              <div>
                <label htmlFor="conducted-input" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Total Classes Conducted</label>
                <input
                  id="conducted-input"
                  type="number"
                  placeholder="e.g. 40"
                  value={conducted}
                  onChange={(e) => setConducted(e.target.value)}
                  className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="attended-input" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Classes Attended</label>
                <input
                  id="attended-input"
                  type="number"
                  placeholder="e.g. 32"
                  value={attended}
                  onChange={(e) => setAttended(e.target.value)}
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
                <Calendar className="h-10 w-10 opacity-30 stroke-[1.5] mb-2" />
                <p className="text-sm">Input total conducted and attended classes to verify status.</p>
              </div>
            )}

            {result && !error && (
              <div className="space-y-6 animate-scale-up">
                
                {/* Score Indicator & Progress Ring */}
                <div className="flex flex-col sm:flex-row items-center sm:space-x-8 space-y-4 sm:space-y-0">
                  
                  {/* SVG Progress Ring */}
                  <div className="relative flex items-center justify-center h-28 w-28 shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="56"
                        cy="56"
                        r={radius}
                        className="stroke-slate-100 dark:stroke-slate-800"
                        strokeWidth={strokeWidth}
                        fill="transparent"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r={radius}
                        className={`transition-all duration-500 ${result.eligible ? 'stroke-emerald-500' : 'stroke-rose-500'}`}
                        strokeWidth={strokeWidth}
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-xl font-black text-slate-905 dark:text-white">{result.percentage}%</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full ${
                      result.eligible 
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-450'
                    }`}>
                      {result.eligible ? 'ELIGIBLE (>= 75%)' : 'NOT ELIGIBLE (< 75%)'}
                    </span>
                    <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                      Attended {attended} of {conducted} classes
                    </h4>
                    <p className="text-xs text-slate-400">Eligibility Requirement Threshold: 75.00%</p>
                  </div>
                </div>

                {/* Additional Streaks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {result.eligible ? (
                    <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 text-center">
                      <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{result.classesCanMiss}</span>
                      <p className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider mt-1">Safe Miss Buffer</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Classes you can miss consecutively and remain eligible.</p>
                    </div>
                  ) : (
                    <div className="bg-rose-500/5 border border-rose-500/10 rounded-xl p-4 text-center">
                      <span className="text-2xl font-black text-rose-600 dark:text-rose-450">{result.classesToAttend}</span>
                      <p className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider mt-1">Consequent Streak Needed</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Classes you must attend consecutively to reach 75% limit.</p>
                    </div>
                  )}
                  
                  <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-4 flex flex-col justify-center text-center">
                    <span className="text-xs font-bold text-slate-650 dark:text-slate-300">
                      {result.eligible 
                        ? 'Keep up the good buffer!' 
                        : 'Action required immediately.'}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {result.eligible 
                        ? 'You have attended enough classes to remain compliant with requirements.' 
                        : 'Attendance rate is below the college standard. Raise it to attend finals.'}
                    </p>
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
