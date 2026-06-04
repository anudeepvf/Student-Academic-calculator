import { useState } from 'react';
import { 
  Percent, Award, ArrowLeftRight, BookOpen, Target, Calendar, 
  ChevronDown, ChevronUp, ChevronRight, GraduationCap 
} from 'lucide-react';

interface HomeProps {
  setActiveTab: (tab: string) => void;
  setSelectedTool: (tool: string) => void;
}

export default function Home({ setActiveTab, setSelectedTool }: HomeProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const tools = [
    {
      id: 'percentage',
      icon: <Percent className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
      title: "Percentage Calculator",
      description: "Instantly check percentage marks and letter grade indicators from numeric scores.",
      color: "hover:border-blue-500/30"
    },
    {
      id: 'cgpa',
      icon: <Award className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />,
      title: "CGPA Calculator",
      description: "Manage semester-wise SGPAs to compute Cumulative Grade Point Average details.",
      color: "hover:border-indigo-500/30"
    },
    {
      id: 'converter',
      icon: <ArrowLeftRight className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
      title: "Percentage ↔ CGPA",
      description: "Two-way quick converter between scale percentage values and 10.0 scale CGPA.",
      color: "hover:border-emerald-500/30"
    },
    {
      id: 'grade',
      icon: <BookOpen className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
      title: "Grade Calculator",
      description: "Map marks directly to O, A+, A, B+, B, C, F grade scale limits.",
      color: "hover:border-amber-500/30"
    },
    {
      id: 'prediction',
      icon: <Target className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
      title: "Result Predictor",
      description: "Solve for final written marks required to secure target semesters percentages.",
      color: "hover:border-rose-500/30"
    },
    {
      id: 'attendance',
      icon: <Calendar className="h-6 w-6 text-sky-600 dark:text-sky-400" />,
      title: "Attendance Suite",
      description: "Calculate current lecture percentage and streaks needed to maintain 75%.",
      color: "hover:border-sky-500/30"
    }
  ];

  const faqs = [
    {
      q: "How is the CGPA computed in this suite?",
      a: "The suite uses the standard university arithmetic formula: CGPA = Sum of SGPA / Number of semesters. It calculates unweighted average grade scores across semester terms."
    },
    {
      q: "How does the Percentage ↔ CGPA converter translate values?",
      a: "It employs the AICTE standard multiplier: Percentage = CGPA × 9.5, and CGPA = Percentage / 9.5. This conversion is widely adopted across colleges."
    },
    {
      q: "What is the attendance calculator's eligibility threshold?",
      a: "It is set to 75.00%, which is the standard regulatory requirement in most colleges and universities. The calculator tells you consecutive lectures to attend or miss based on this benchmark."
    },
    {
      q: "Are my grade details sent to any database?",
      a: "No. The application is completely local and runs client-side in your web browser. No analytics data, marks, or inputs are sent to any server. Your information is 100% private."
    }
  ];

  const handleToolClick = (toolId: string) => {
    setSelectedTool(toolId);
    setActiveTab('tools');
  };

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="space-y-16 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto animate-fade-in">
      
      {/* Hero Section */}
      <section className="text-center space-y-6 max-w-4xl mx-auto pt-4 sm:pt-8">
        <div className="inline-flex items-center space-x-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase">
          <GraduationCap className="h-4 w-4" />
          <span>University Companion Suite</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 dark:from-white dark:via-blue-300 dark:to-white bg-clip-text text-transparent">
          Compute Academic Projections Instantly
        </h1>
        
        <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Evaluate grades, CGPA milestones, final written marks requirements, and lecture attendance compliance thresholds securely on your local device.
        </p>

        <div className="flex justify-center pt-2">
          <button 
            onClick={() => handleToolClick('percentage')}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3.5 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg transition-all text-sm cursor-pointer"
          >
            <span>Launch Calculators Suite</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Feature statistics counter */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto border-y border-slate-200/40 dark:border-slate-800/40 py-8">
        <div className="text-center">
          <p className="text-3xl font-extrabold text-blue-650 dark:text-blue-400">100%</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-1">Client-Side Calculations</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">6+</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-1">Core Academic Tools</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">Zero</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-1">Sign-ups & Logins</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">Instant</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-1">PDF Reports Generation</p>
        </div>
      </section>

      {/* Calculator cards list */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Academic Calculator Tools</h2>
          <p className="text-sm text-slate-400 mt-1">Select a calculator tool to start modeling your course numbers.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tl, idx) => (
            <div 
              key={idx} 
              onClick={() => handleToolClick(tl.id)}
              className={`glass-card glass-card-hover rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm cursor-pointer flex flex-col justify-between ${tl.color}`}
            >
              <div>
                <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-900/50 w-fit rounded-xl">
                  {tl.icon}
                </div>
                <h3 className="text-base font-bold text-slate-905 dark:text-white">{tl.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{tl.description}</p>
              </div>
              
              <div className="pt-4 flex items-center space-x-1 text-xs text-blue-600 dark:text-blue-450 font-bold mt-2">
                <span>Start calculation</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Accordion FAQ section */}
      <section className="max-w-3xl mx-auto space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-905 dark:text-white">Frequently Asked Questions</h2>
          <p className="text-sm text-slate-400 mt-1">Quick answers to common questions about calculations and metrics.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx}
              className="glass-card rounded-xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full flex justify-between items-center px-5 py-4 text-left font-bold text-slate-800 dark:text-slate-200 text-sm sm:text-base hover:bg-slate-50 dark:hover:bg-slate-900/35 transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? <ChevronUp className="h-5 w-5 text-slate-500" /> : <ChevronDown className="h-5 w-5 text-slate-500" />}
              </button>

              {openFaq === idx && (
                <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-900 animate-slide-down">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
