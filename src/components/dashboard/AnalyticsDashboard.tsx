import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import { LayoutDashboard, Maximize2, Minimize2, Sparkles, Database } from 'lucide-react';
import type { CalculationHistoryItem } from '../../utils/academicUtils';

interface AnalyticsDashboardProps {
  history: CalculationHistoryItem[];
  onShowToast: (msg: string, type: 'success' | 'info') => void;
}

// 1. Mock/Demo Data for showcase
const DEMO_PERCENTAGE_DATA = [
  { name: 'Test 1', percentage: 65 },
  { name: 'Quiz 2', percentage: 78 },
  { name: 'Midterm', percentage: 82 },
  { name: 'Quiz 3', percentage: 88 },
  { name: 'Final', percentage: 91 },
];

const DEMO_CGPA_DATA = [
  { semester: 'Sem 1', gpa: 7.8, average: 8.2 },
  { semester: 'Sem 2', gpa: 8.2, average: 8.2 },
  { semester: 'Sem 3', gpa: 8.6, average: 8.2 },
  { semester: 'Sem 4', gpa: 8.9, average: 8.2 },
];

const DEMO_ATTENDANCE_DATA = [
  { name: 'Attended', value: 34, color: '#16A34A' },
  { name: 'Missed', value: 6, color: '#DC2626' },
];

const DEMO_PERFORMANCE_DISTRIBUTION = [
  { grade: 'O', count: 2 },
  { grade: 'A+', count: 4 },
  { grade: 'A', count: 3 },
  { grade: 'B+', count: 1 },
  { grade: 'B', count: 0 },
  { grade: 'C', count: 0 },
];

export default function AnalyticsDashboard({ history, onShowToast }: AnalyticsDashboardProps) {
  const [useDemo, setUseDemo] = useState<boolean>(history.length === 0);
  const [fullscreenChart, setFullscreenChart] = useState<string | null>(null);

  // Extract metrics from history if not using demo
  const getPercentageData = () => {
    if (useDemo) return DEMO_PERCENTAGE_DATA;
    const items = history.filter(h => h.calculatorType === 'percentage');
    if (items.length === 0) return DEMO_PERCENTAGE_DATA;
    return items.slice(-5).map((item, idx) => ({
      name: `Calc ${idx + 1}`,
      percentage: Number(item.outputs.percentage)
    }));
  };

  const getCgpaData = () => {
    if (useDemo) return DEMO_CGPA_DATA;
    const items = history.filter(h => h.calculatorType === 'cgpa');
    if (items.length === 0) return DEMO_CGPA_DATA;
    
    // We can extract semester SGPA array from the latest CGPA calculation
    const latestCgpa = items[items.length - 1];
    const sgpas = latestCgpa.inputs.semesterSgpas as number[] || [];
    
    if (sgpas.length === 0) return DEMO_CGPA_DATA;
    
    let cumulativeSum = 0;
    return sgpas.map((gpa, idx) => {
      cumulativeSum += gpa;
      return {
        semester: `Sem ${idx + 1}`,
        gpa: gpa,
        average: Number((cumulativeSum / (idx + 1)).toFixed(2))
      };
    });
  };

  const getAttendanceData = () => {
    if (useDemo) return DEMO_ATTENDANCE_DATA;
    const items = history.filter(h => h.calculatorType === 'attendance');
    if (items.length === 0) return DEMO_ATTENDANCE_DATA;
    const latest = items[items.length - 1];
    const attended = Number(latest.inputs.classesAttended);
    const conducted = Number(latest.inputs.classesConducted);
    return [
      { name: 'Attended', value: attended, color: '#16A34A' },
      { name: 'Missed', value: conducted - attended, color: '#DC2626' }
    ];
  };

  const getPerformanceDistribution = () => {
    if (useDemo) return DEMO_PERFORMANCE_DISTRIBUTION;
    const items = history.filter(h => h.calculatorType === 'grade');
    if (items.length === 0) return DEMO_PERFORMANCE_DISTRIBUTION;
    
    const grades = ['O', 'A+', 'A', 'B+', 'B', 'C', 'F'];
    const distribution = grades.map(g => ({ grade: g, count: 0 }));
    
    items.forEach(item => {
      const gLetter = String(item.outputs.grade);
      const slot = distribution.find(d => d.grade === gLetter);
      if (slot) slot.count += 1;
    });
    
    return distribution;
  };

  const handleDownloadCSV = (chartType: string) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (chartType === 'percentage') {
      csvContent += "Name,Percentage\n";
      getPercentageData().forEach(row => {
        csvContent += `${row.name},${row.percentage}\n`;
      });
    } else if (chartType === 'cgpa') {
      csvContent += "Semester,GPA,Running Average\n";
      getCgpaData().forEach(row => {
        csvContent += `${row.semester},${row.gpa},${row.average}\n`;
      });
    } else if (chartType === 'attendance') {
      csvContent += "Category,Value\n";
      getAttendanceData().forEach(row => {
        csvContent += `${row.name},${row.value}\n`;
      });
    } else {
      csvContent += "Grade,Count\n";
      getPerformanceDistribution().forEach(row => {
        csvContent += `${row.grade},${row.count}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${chartType}_chart_data.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast(`CSV data downloaded for ${chartType} chart!`, 'success');
  };

  const renderFullscreenModal = () => {
    if (!fullscreenChart) return null;

    let chartContent = null;
    let title = "";

    if (fullscreenChart === 'percentage') {
      title = "Percentage Progress Chart";
      chartContent = (
        <AreaChart data={getPercentageData()}>
          <defs>
            <linearGradient id="fullscreen-percentGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.05}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="name" stroke="#94A3B8" />
          <YAxis domain={[0, 100]} stroke="#94A3B8" />
          <Tooltip contentStyle={{ borderRadius: '12px' }} />
          <Area type="monotone" dataKey="percentage" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#fullscreen-percentGrad)" />
        </AreaChart>
      );
    } else if (fullscreenChart === 'cgpa') {
      title = "CGPA Trend Chart";
      chartContent = (
        <LineChart data={getCgpaData()}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="semester" stroke="#94A3B8" />
          <YAxis domain={[0, 10]} stroke="#94A3B8" />
          <Tooltip contentStyle={{ borderRadius: '12px' }} />
          <Legend />
          <Line type="monotone" dataKey="gpa" name="Semester GPA" stroke="#4F46E5" strokeWidth={2.5} activeDot={{ r: 8 }} />
          <Line type="monotone" dataKey="average" name="Cumulative CGPA" stroke="#10B981" strokeWidth={2} strokeDasharray="5 5" />
        </LineChart>
      );
    } else if (fullscreenChart === 'attendance') {
      title = "Attendance Breakdown";
      const data = getAttendanceData();
      chartContent = (
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: '12px' }} />
          <Legend />
        </PieChart>
      );
    } else {
      title = "Academic Grade Distribution";
      chartContent = (
        <BarChart data={getPerformanceDistribution()}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="grade" stroke="#94A3B8" />
          <YAxis stroke="#94A3B8" allowDecimals={false} />
          <Tooltip contentStyle={{ borderRadius: '12px' }} />
          <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
        </BarChart>
      );
    }

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in no-print">
        <div className="glass-card w-full max-w-4xl rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-2xl flex flex-col justify-between h-[500px]">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
            <button
              onClick={() => setFullscreenChart(null)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 hover:text-slate-800 dark:hover:text-white rounded-xl transition-all cursor-pointer"
            >
              <Minimize2 className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 min-h-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartContent}
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-6">
      
      {/* Header & Modes */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/50 dark:border-slate-800/50 pb-4">
        <div className="flex items-center space-x-2 text-slate-800 dark:text-white">
          <LayoutDashboard className="h-5.5 w-5.5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl font-bold tracking-tight">Academic Analytics Dashboard</h2>
        </div>
        
        {/* Toggle Mode */}
        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl text-xs font-semibold no-print">
          <button 
            onClick={() => { setUseDemo(false); if(history.length === 0) { onShowToast("No user history yet. Showing fallback demo.", "info"); setUseDemo(true); } }}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all ${!useDemo ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>My Calculations</span>
          </button>
          <button 
            onClick={() => setUseDemo(true)}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all ${useDemo ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Showcase Demo</span>
          </button>
        </div>
      </div>

      {history.length === 0 && !useDemo && (
        <div className="glass-card rounded-2xl p-8 text-center max-w-xl mx-auto border border-dashed border-slate-350 dark:border-slate-750">
          <p className="text-sm font-semibold text-slate-500 mb-2">No History Data Logged Yet</p>
          <p className="text-xs text-slate-400 mb-4">Calculate and click "Save" on any tool to see your academic progress visuals here, or switch to Demo Mode above to view charts preview.</p>
        </div>
      )}

      {(history.length > 0 || useDemo) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Chart 1: Percentage Progress */}
          <div className="glass-card rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between h-[320px]">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Percentage Progress Chart</h3>
                <p className="text-[10px] text-slate-450">Trend of latest 5 percentage calculations</p>
              </div>
              <div className="flex space-x-1 no-print">
                <button onClick={() => handleDownloadCSV('percentage')} className="text-[10px] px-2 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-450 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer" title="Download CSV">CSV</button>
                <button onClick={() => setFullscreenChart('percentage')} className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg cursor-pointer"><Maximize2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <div className="flex-1 min-h-0 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={getPercentageData()}>
                  <defs>
                    <linearGradient id="percentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={10} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="percentage" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#percentGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: CGPA Semester Trend */}
          <div className="glass-card rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between h-[320px]">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">CGPA & SGPA Trend Chart</h3>
                <p className="text-[10px] text-slate-450">Comparison of SGPA vs Cumulative Average</p>
              </div>
              <div className="flex space-x-1 no-print">
                <button onClick={() => handleDownloadCSV('cgpa')} className="text-[10px] px-2 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-450 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer" title="Download CSV">CSV</button>
                <button onClick={() => setFullscreenChart('cgpa')} className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg cursor-pointer"><Maximize2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <div className="flex-1 min-h-0 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getCgpaData()}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="semester" stroke="#94A3B8" fontSize={10} />
                  <YAxis domain={[0, 10]} stroke="#94A3B8" fontSize={10} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Line type="monotone" dataKey="gpa" stroke="#4F46E5" strokeWidth={2} activeDot={{ r: 6 }} dot={{ strokeWidth: 2 }} />
                  <Line type="monotone" dataKey="average" stroke="#10B981" strokeWidth={1.5} strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Attendance Breakdown */}
          <div className="glass-card rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between h-[320px]">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Attendance Pie Chart</h3>
                <p className="text-[10px] text-slate-450">Proportion of lectures attended vs missed</p>
              </div>
              <div className="flex space-x-1 no-print">
                <button onClick={() => handleDownloadCSV('attendance')} className="text-[10px] px-2 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-450 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer" title="Download CSV">CSV</button>
                <button onClick={() => setFullscreenChart('attendance')} className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg cursor-pointer"><Maximize2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <div className="flex-1 min-h-0 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={getAttendanceData()}
                    cx="50%"
                    cy="40%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {getAttendanceData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', marginTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Academic Performance Distribution */}
          <div className="glass-card rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col justify-between h-[320px]">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Academic Performance Bar Chart</h3>
                <p className="text-[10px] text-slate-450">Frequency of letter grades scored</p>
              </div>
              <div className="flex space-x-1 no-print">
                <button onClick={() => handleDownloadCSV('performance')} className="text-[10px] px-2 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-450 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer" title="Download CSV">CSV</button>
                <button onClick={() => setFullscreenChart('performance')} className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg cursor-pointer"><Maximize2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <div className="flex-1 min-h-0 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getPerformanceDistribution()}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="grade" stroke="#94A3B8" fontSize={10} />
                  <YAxis stroke="#94A3B8" fontSize={10} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      {/* Render Fullscreen Modal */}
      {renderFullscreenModal()}
    </div>
  );
}
