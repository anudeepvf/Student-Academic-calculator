import { ShieldAlert, Cpu, Sparkles, CheckCircle2 } from 'lucide-react';

export default function About() {
  const points = [
    {
      icon: <ShieldAlert className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
      title: "100% Client-Side Privacy",
      description: "We do not store your grades, attendance, or performance details on any server. All calculations happen instantly inside your browser, making it completely private and secure."
    },
    {
      icon: <Cpu className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />,
      title: "Lightning-Fast Computations",
      description: "Powered by modern React and TypeScript, calculations are triggered instantly as you type. Avoid loading spinner delays or form submission refreshes."
    },
    {
      icon: <Sparkles className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
      title: "Premium User Experience",
      description: "Designed with responsive layouts, smooth animations, glassmorphism surfaces, and automatic light/dark modes that adjust perfectly to standard screens."
    }
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          About Academic Suite
        </h1>
        <p className="mt-4 text-lg text-slate-500 dark:text-slate-400">
          The ultimate student companion designed to make grade and attendance projections effortless and accurate.
        </p>
      </div>

      {/* Philosophy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {points.map((pt, idx) => (
          <div key={idx} className="glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm flex flex-col items-center text-center">
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl">
              {pt.icon}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">{pt.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{pt.description}</p>
          </div>
        ))}
      </div>

      {/* Grade System details */}
      <div className="glass-card rounded-2xl p-8 border border-slate-200/50 dark:border-slate-800/50 shadow-sm mb-12">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Core Calculations Standard</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          Our calculator features mathematical systems standard across leading universities globally.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start space-x-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Percentage to CGPA Converter</h4>
              <p className="text-xs text-slate-500 mt-0.5">Conversions follow the standard AICTE/university system multiplying or dividing by 9.5.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm text-slate-900 dark:text-white">75% Attendance Compliance</h4>
              <p className="text-xs text-slate-500 mt-0.5">Provides precise details on consecutive lectures to attend or buffer lectures that can be missed safely.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
