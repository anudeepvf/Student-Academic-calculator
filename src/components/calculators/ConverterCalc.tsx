import { useState } from 'react';
import { ArrowLeftRight, RefreshCw, Save, Download, Printer } from 'lucide-react';
import { percentageToCgpa, cgpaToPercentage } from '../../utils/academicUtils';
import type { CalculationHistoryItem } from '../../utils/academicUtils';
import { downloadPDFReport, downloadResultSummary } from '../../utils/pdfGenerator';

interface ConverterCalcProps {
  onSaveHistory: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
  onShowToast: (msg: string, type: 'success' | 'info') => void;
}

export default function ConverterCalc({ onSaveHistory, onShowToast }: ConverterCalcProps) {
  const [percentage, setPercentage] = useState<string>('');
  const [cgpa, setCgpa] = useState<string>('');

  const handlePercentageChange = (val: string) => {
    setPercentage(val);
    if (val === '') {
      setCgpa('');
      return;
    }
    const num = parseFloat(val);
    if (!isNaN(num)) {
      const converted = percentageToCgpa(num);
      setCgpa(converted.toString());
    } else {
      setCgpa('');
    }
  };

  const handleCgpaChange = (val: string) => {
    setCgpa(val);
    if (val === '') {
      setPercentage('');
      return;
    }
    const num = parseFloat(val);
    if (!isNaN(num)) {
      const converted = cgpaToPercentage(num);
      setPercentage(converted.toString());
    } else {
      setPercentage('');
    }
  };

  const handleReset = () => {
    setPercentage('');
    setCgpa('');
  };

  const handleSave = () => {
    if (percentage === '' || cgpa === '') return;
    onSaveHistory({
      calculatorType: 'converter',
      inputs: { percentage: parseFloat(percentage) },
      outputs: { cgpa: parseFloat(cgpa) }
    });
    onShowToast('Conversion saved to history!', 'success');
  };

  const handlePrint = () => {
    if (percentage === '' || cgpa === '') return;
    downloadPDFReport({
      title: 'Percentage ↔ CGPA Conversion Report',
      date: new Date().toLocaleDateString(),
      calculatorType: 'converter',
      inputs: { percentage: `${percentage}%` },
      outputs: { cgpa: `${cgpa} / 10` },
      insights: [
        `Converted ${percentage}% to CGPA: ${cgpa}.`,
        `Converted ${cgpa} CGPA to Percentage: ${percentage}%.`,
        `Formula: CGPA = Percentage / 9.5 (and vice-versa).`
      ]
    });
  };

  const handleDownload = () => {
    if (percentage === '' || cgpa === '') return;
    downloadResultSummary({
      title: 'Percentage ↔ CGPA Conversion Summary',
      date: new Date().toLocaleString(),
      calculatorType: 'converter',
      inputs: { percentage: `${percentage}%` },
      outputs: { cgpa: `${cgpa} / 10` },
      insights: [
        `Percentage: ${percentage}%`,
        `CGPA: ${cgpa}`,
        `Conversion Multiplier: 9.5`
      ]
    });
  };

  return (
    <div className="w-full space-y-6">
      <div className="glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm max-w-2xl mx-auto">
        <div className="space-y-6">
          
          <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
            <ArrowLeftRight className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Percentage ↔ CGPA Converter</h2>
          </div>
          <p className="text-xs text-slate-500">
            Two-way instant conversion. Type in either field to convert values automatically using standard 9.5 multiplier.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            
            {/* Percentage Input */}
            <div className="space-y-2">
              <label htmlFor="convert-percent" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Percentage (%)</label>
              <div className="relative">
                <input
                  id="convert-percent"
                  type="number"
                  placeholder="e.g. 85.5"
                  value={percentage}
                  onChange={(e) => handlePercentageChange(e.target.value)}
                  className="glass-input w-full rounded-xl px-4 py-3.5 text-base font-bold text-center"
                />
                <span className="absolute right-4 top-4 text-xs font-semibold text-slate-400">%</span>
              </div>
              <p className="text-[10px] text-slate-400 text-center">CGPA × 9.5</p>
            </div>

            {/* CGPA Input */}
            <div className="space-y-2">
              <label htmlFor="convert-cgpa" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">CGPA (out of 10)</label>
              <div className="relative">
                <input
                  id="convert-cgpa"
                  type="number"
                  placeholder="e.g. 9.0"
                  value={cgpa}
                  onChange={(e) => handleCgpaChange(e.target.value)}
                  className="glass-input w-full rounded-xl px-4 py-3.5 text-base font-bold text-center"
                />
                <span className="absolute right-4 top-4 text-xs font-semibold text-slate-400">/ 10</span>
              </div>
              <p className="text-[10px] text-slate-400 text-center">Percentage / 9.5</p>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 pt-4">
            <button
              onClick={handleReset}
              className="flex-1 flex items-center justify-center space-x-1 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 py-3 rounded-xl text-sm transition-all cursor-pointer font-medium text-slate-500 dark:text-slate-400"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Clear Inputs</span>
            </button>

            {percentage !== '' && cgpa !== '' && (
              <div className="flex-1 grid grid-cols-3 gap-2">
                <button
                  onClick={handleSave}
                  className="flex items-center justify-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-3 px-2 rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
                  title="Save to History"
                >
                  <Save className="h-4 w-4" />
                  <span className="hidden sm:inline">Save</span>
                </button>

                <button
                  onClick={handleDownload}
                  className="flex items-center justify-center space-x-1 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold py-3 px-2 rounded-xl transition-all cursor-pointer"
                  title="Download summary txt"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Summary</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="flex items-center justify-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-3 px-2 rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                  title="Print Report"
                >
                  <Printer className="h-4 w-4" />
                  <span className="hidden sm:inline">Report</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
