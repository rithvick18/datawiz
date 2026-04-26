
import React from 'react';
import { AppTheme } from '../types';
import { ShieldCheck, Zap, BarChart3, ArrowRight, Sparkles, LayoutDashboard } from 'lucide-react';

interface IntroPageProps {
  onStart: () => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
}

const THEMES: { id: AppTheme; name: string; color: string }[] = [
  { id: 'indigo', name: 'Cosmic', color: 'bg-indigo-500' },
  { id: 'emerald', name: 'Nature', color: 'bg-emerald-500' },
  { id: 'violet', name: 'Royal', color: 'bg-violet-500' },
  { id: 'rose', name: 'Berry', color: 'bg-rose-500' },
  { id: 'amber', name: 'Sunset', color: 'bg-amber-500' },
  { id: 'cyan', name: 'Ocean', color: 'bg-cyan-500' },
];

export const IntroPage: React.FC<IntroPageProps> = ({ onStart, theme, setTheme }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans text-slate-100">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="/video.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay for readability */}
      <div className="absolute inset-0 bg-slate-950/70 z-0"></div>

      {/* Background Ambience */}
      <div className={`absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-${theme}-500/10 rounded-full blur-[120px] pointer-events-none transition-colors duration-700 z-0`}></div>
      <div className={`absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-${theme}-500/5 rounded-full blur-[100px] pointer-events-none transition-colors duration-700 z-0`}></div>

      <div className="max-w-4xl w-full z-10 flex flex-col items-center text-center">

        {/* Logo/Header */}
        <div className="mb-8 animate-in fade-in slide-in-from-top-8 duration-700 flex flex-col items-center">
          <div className={`inline-flex items-center justify-center p-4 bg-${theme}-500/10 rounded-2xl mb-6 shadow-2xl ring-1 ring-${theme}-500/20`}>
            <LayoutDashboard className={`text-${theme}-400 w-12 h-12`} />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Data<span className={`text-${theme}-400 transition-colors duration-500`}>wiz</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            The next generation of <span className={`text-${theme}-400 font-medium transition-colors`}>AI-powered Business Intelligence</span>.
            Instantly transform raw data into interactive, role-secure executive dashboards.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150">
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-6 rounded-xl hover:bg-slate-800/50 transition-colors">
            <Sparkles className={`text-${theme}-400 mb-3`} size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Generative AI Core</h3>
            <p className="text-sm text-slate-400">Describe what you want to see in plain English. Gemini 3 Pro generates complex visualizations instantly.</p>
          </div>
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-6 rounded-xl hover:bg-slate-800/50 transition-colors">
            <ShieldCheck className={`text-${theme}-400 mb-3`} size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Enterprise Security</h3>
            <p className="text-sm text-slate-400">Built-in Row-Level (RLS) and Column-Level Security (CLS) ensures users only see what they are authorized to.</p>
          </div>
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-6 rounded-xl hover:bg-slate-800/50 transition-colors">
            <BarChart3 className={`text-${theme}-400 mb-3`} size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Deep Analytics</h3>
            <p className="text-sm text-slate-400">Interactive drill-downs, cross-filtering, and automated insights powered by a sophisticated data engine.</p>
          </div>
        </div>

        {/* Theme Selector */}
        <div className="mb-10 animate-in fade-in duration-700 delay-300">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">Choose your Workspace Theme</p>
          <div className="flex flex-wrap justify-center gap-4">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`flex flex-col items-center gap-2 group`}
              >
                <div className={`w-12 h-12 rounded-full ${t.color} flex items-center justify-center transition-all duration-300 ${theme === t.id ? 'ring-4 ring-offset-4 ring-offset-slate-950 ring-white scale-110' : 'opacity-60 hover:opacity-100 hover:scale-105'}`}>
                  {theme === t.id && <Zap size={16} className="text-white fill-white" />}
                </div>
                <span className={`text-xs font-medium transition-colors ${theme === t.id ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`}>{t.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="relative group animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500 w-full md:w-auto -mt-6">
          {/* Thin gradient border */}
          <div className={`absolute inset-0 bg-gradient-to-r from-${theme}-500 via-purple-400 to-${theme}-500 rounded-xl p-px`}></div>

          <button
            onClick={onStart}
            className={`relative px-6 py-3 bg-gradient-to-r from-${theme}-600 via-${theme}-500 to-purple-600 text-white rounded-lg font-bold text-base transition-all duration-300 w-full md:w-auto overflow-hidden hover:shadow-lg hover:shadow-${theme}-500/30`}
          >
            {/* Shine effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>

            <span className="relative flex items-center justify-center gap-3">
              <Sparkles size={20} className="group-hover:rotate-12 transition-transform duration-300" />
              Launch Platform
              <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-300" />
            </span>
          </button>
        </div>

      </div>

      <div className="absolute bottom-2 text-slate-600 text-xs text-center">
        Powered by Mistral &bull; React 19 &bull; Tailwind CSS
      </div>
    </div>
  );
};
