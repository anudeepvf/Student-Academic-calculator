import { Calculator, Shield, Heart } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export default function Footer({ setActiveTab }: FooterProps) {
  return (
    <footer className="w-full bg-slate-900 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800 mt-auto no-print">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo & Vision */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
                <Calculator className="h-5 w-5" />
              </div>
              <span className="font-bold text-lg">Academic Suite</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm">
              Providing fast, modern, and private educational tools. All calculators execute fully locally inside your web browser. No data ever leaves your device.
            </p>
          </div>
          
          {/* Internal Navigation */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Calculators</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => setActiveTab('tools')} className="hover:text-white transition-colors">
                  Percentage Calculator
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('tools')} className="hover:text-white transition-colors">
                  CGPA & Semester GPA
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('tools')} className="hover:text-white transition-colors">
                  Marks to Grade
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('tools')} className="hover:text-white transition-colors">
                  Attendance Eligibility
                </button>
              </li>
            </ul>
          </div>
          
          {/* Support / Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => setActiveTab('about')} className="hover:text-white transition-colors">
                  About the Project
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('contact')} className="hover:text-white transition-colors">
                  Contact Support
                </button>
              </li>
              <li className="flex items-center space-x-1.5 hover:text-white transition-colors cursor-pointer">
                <Shield className="h-4 w-4" />
                <span>Privacy First</span>
              </li>
            </ul>
          </div>

        </div>
        
        <div className="border-t border-slate-800 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs">
          <p>© {new Date().getFullYear()} Student Academic Calculator Suite. All rights reserved.</p>
          <p className="flex items-center mt-4 sm:mt-0">
            Built for college & university students with
            <Heart className="h-3 w-3 text-red-500 mx-1 fill-red-500" />
            and Tailwind CSS.
          </p>
        </div>
      </div>
    </footer>
  );
}
