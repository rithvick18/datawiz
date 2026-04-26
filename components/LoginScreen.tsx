
import React, { useState } from 'react';
import { AuthUser, UserRole, AppTheme } from '../types';
import { LayoutDashboard, Shield, ShieldAlert, Users, ArrowRight } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (user: AuthUser) => void;
  theme: AppTheme;
}

const DEMO_USERS: AuthUser[] = [
  { id: '1', username: 'admin', role: 'Admin', name: 'System Administrator' },
  { id: '2', username: 'manager', role: 'Manager', name: 'Regional Manager' },
  { id: '3', username: 'viewer', role: 'Viewer', name: 'Sales Associate' }
];

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, theme }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = DEMO_USERS.find(u => u.username === username);
    if (user && password === `${user.username}123`) {
      onLogin(user);
    } else {
      setError('Invalid credentials');
    }
  };

  const quickLogin = (user: AuthUser) => {
    setUsername(user.username);
    setPassword(`${user.username}123`);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden animate-in fade-in duration-500">
      {/* Background decoration */}
      <div className={`absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-${theme}-600/20 rounded-full blur-[120px] pointer-events-none transition-colors duration-700`}></div>
      <div className={`absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-${theme}-600/10 rounded-full blur-[100px] pointer-events-none transition-colors duration-700`}></div>

      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md z-10 relative">
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center p-3 bg-${theme}-500/10 rounded-xl mb-4`}>
            <LayoutDashboard className={`text-${theme}-400`} size={32} />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Welcome to Data<span className={`text-${theme}-400`}>wiz</span></h1>
          <p className="text-slate-400 text-sm">Enterprise Business Intelligence Platform</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-${theme}-500 focus:border-${theme}-500 outline-none transition-all`}
              placeholder="Enter username"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-${theme}-500 focus:border-${theme}-500 outline-none transition-all`}
              placeholder="••••••••"
            />
          </div>
          
          {error && <div className="text-rose-400 text-sm flex items-center gap-2"><ShieldAlert size={14}/> {error}</div>}

          <button type="submit" className={`w-full bg-${theme}-600 hover:bg-${theme}-500 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-${theme}-500/25`}>
             Sign In <ArrowRight size={18} />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-800">
          <p className="text-xs text-slate-500 mb-4 text-center">Quick Demo Access</p>
          <div className="grid grid-cols-3 gap-2">
             <button onClick={() => quickLogin(DEMO_USERS[0])} className={`flex flex-col items-center gap-2 p-3 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-${theme}-500/50 rounded-lg transition-all group`}>
                <ShieldAlert size={20} className="text-rose-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-medium text-slate-300">Admin</span>
             </button>
             <button onClick={() => quickLogin(DEMO_USERS[1])} className={`flex flex-col items-center gap-2 p-3 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-${theme}-500/50 rounded-lg transition-all group`}>
                <Shield size={20} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-medium text-slate-300">Manager</span>
             </button>
             <button onClick={() => quickLogin(DEMO_USERS[2])} className={`flex flex-col items-center gap-2 p-3 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-${theme}-500/50 rounded-lg transition-all group`}>
                <Users size={20} className="text-sky-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-medium text-slate-300">Viewer</span>
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
