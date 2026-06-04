import { useState, useEffect } from 'react';
import { 
  Percent, Award, ArrowLeftRight, BookOpen, Target, Calendar, 
  LayoutDashboard, History, Trash2, CheckCircle2, Info, X 
} from 'lucide-react';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './components/Home';
import About from './components/About';
import Contact from './components/Contact';

// Calculators
import PercentageCalc from './components/calculators/PercentageCalc';
import Cgpacalc from './components/calculators/Cgpacalc';
import ConverterCalc from './components/calculators/ConverterCalc';
import GradeCalc from './components/calculators/GradeCalc';
import PredictionCalc from './components/calculators/PredictionCalc';
import AttendanceCalc from './components/calculators/AttendanceCalc';

// Dashboard
import AnalyticsDashboard from './components/dashboard/AnalyticsDashboard';

import type { CalculationHistoryItem } from './utils/academicUtils';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedTool, setSelectedTool] = useState<string>('percentage'); // default calculator
  
  // Theme
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('academic_suite_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // History Log
  const [history, setHistory] = useState<CalculationHistoryItem[]>(() => {
    const saved = localStorage.getItem('academic_suite_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Toasts
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Sync theme
  useEffect(() => {
    localStorage.setItem('academic_suite_theme', theme);
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [theme]);

  // Sync history
  useEffect(() => {
    localStorage.setItem('academic_suite_history', JSON.stringify(history));
  }, [history]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const showToast = (message: string, type: 'success' | 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleSaveHistory = (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => {
    const newItem: CalculationHistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleString()
    };
    setHistory(prev => [newItem, ...prev].slice(0, 30)); // Keep last 30 items
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all calculation history?')) {
      setHistory([]);
      showToast('Calculation history cleared!', 'info');
    }
  };

  const handleClearHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(h => h.id !== id));
    showToast('Record deleted.', 'info');
  };

  const renderCalculator = () => {
    switch (selectedTool) {
      case 'percentage':
        return <PercentageCalc onSaveHistory={handleSaveHistory} onShowToast={showToast} />;
      case 'cgpa':
        return <Cgpacalc onSaveHistory={handleSaveHistory} onShowToast={showToast} />;
      case 'converter':
        return <ConverterCalc onSaveHistory={handleSaveHistory} onShowToast={showToast} />;
      case 'grade':
        return <GradeCalc onSaveHistory={handleSaveHistory} onShowToast={showToast} />;
      case 'prediction':
        return <PredictionCalc onSaveHistory={handleSaveHistory} onShowToast={showToast} />;
      case 'attendance':
        return <AttendanceCalc onSaveHistory={handleSaveHistory} onShowToast={showToast} />;
      case 'dashboard':
        return <AnalyticsDashboard history={history} onShowToast={showToast} />;
      default:
        return <PercentageCalc onSaveHistory={handleSaveHistory} onShowToast={showToast} />;
    }
  };

  const calculatorsList = [
    { id: 'percentage', label: 'Percentage', icon: <Percent className="h-4 w-4" /> },
    { id: 'cgpa', label: 'CGPA Calc', icon: <Award className="h-4 w-4" /> },
    { id: 'converter', label: 'Percentage ↔ CGPA', icon: <ArrowLeftRight className="h-4 w-4" /> },
    { id: 'grade', label: 'Grade Calc', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'prediction', label: 'Predictor', icon: <Target className="h-4 w-4" /> },
    { id: 'attendance', label: 'Attendance', icon: <Calendar className="h-4 w-4" /> },
    { id: 'dashboard', label: 'Dashboard & Charts', icon: <LayoutDashboard className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 animate-scale-up no-print">
          <div className="glass-card flex items-center space-x-3 px-4 py-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 shadow-lg bg-white/95 dark:bg-slate-900/95">
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <Info className="h-5 w-5 text-blue-500" />
            )}
            <span className="text-xs sm:text-sm font-semibold text-slate-850 dark:text-slate-100">{toast.message}</span>
            <button 
              onClick={() => setToast(null)} 
              className="text-slate-400 hover:text-slate-655 p-1 rounded-lg"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />

      {/* Main Container */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <Home setActiveTab={setActiveTab} setSelectedTool={setSelectedTool} />
        )}

        {activeTab === 'tools' && (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
            <div className="text-center sm:text-left">
              <h1 className="text-2xl font-black text-slate-905 dark:text-white sm:text-3xl">Academic Calculators & Dashboard</h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">Select an active calculator module below to start calculations.</p>
            </div>

            {/* Calculators Sub Navigation */}
            <div className="flex overflow-x-auto pb-2 space-x-1.5 scrollbar-thin scrollbar-thumb-slate-200 border-b border-slate-250/20 dark:border-slate-800/50 no-print">
              {calculatorsList.map(calc => (
                <button
                  key={calc.id}
                  onClick={() => setSelectedTool(calc.id)}
                  className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedTool === calc.id
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 dark:bg-slate-900/60 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900'
                  }`}
                >
                  {calc.icon}
                  <span>{calc.label}</span>
                </button>
              ))}
            </div>

            {/* Render Selected Tool */}
            <div className="w-full">
              {renderCalculator()}
            </div>

            {/* Recent History Segment */}
            {selectedTool !== 'dashboard' && (
              <div className="glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm no-print">
                <div className="flex justify-between items-center border-b border-slate-200/50 dark:border-slate-800/50 pb-3 mb-4">
                  <div className="flex items-center space-x-2 text-slate-800 dark:text-white">
                    <History className="h-5 w-5 text-slate-500" />
                    <h3 className="text-base font-bold">Recent Calculations</h3>
                  </div>
                  {history.length > 0 && (
                    <button
                      onClick={handleClearHistory}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/25 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center space-x-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Clear All</span>
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">Your recent calculation history logs will appear here once saved.</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/50 max-h-[220px] overflow-y-auto pr-1">
                    {history.map((log) => (
                      <div key={log.id} className="py-3 flex justify-between items-center text-xs">
                        <div className="space-y-1">
                          <span className="font-bold text-slate-800 dark:text-slate-200 capitalize">
                            {log.calculatorType === 'cgpa' ? 'CGPA Calculation' : `${log.calculatorType} calculator`}
                          </span>
                          <div className="flex items-center space-x-4 text-[10px] text-slate-450">
                            <span>{log.timestamp}</span>
                            <span>Inputs: {JSON.stringify(log.inputs)}</span>
                            <span>Outputs: {JSON.stringify(log.outputs)}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleClearHistoryItem(log.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                          title="Delete Record"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'about' && <About />}

        {activeTab === 'contact' && <Contact />}
      </main>

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />

    </div>
  );
}
