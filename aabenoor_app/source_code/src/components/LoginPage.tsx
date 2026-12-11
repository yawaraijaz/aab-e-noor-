import React, { useState } from 'react';
import { Droplet, Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    // Supports user: yawar, password: yawar123 (and admin as fallback)
    if (
      (cleanUser === 'yawar' && cleanPass === 'yawar123') ||
      (cleanUser === 'admin' && (cleanPass === 'admin123' || cleanPass === 'yawar123'))
    ) {
      sessionStorage.setItem('aabenoor_auth_logged_in', 'true');
      onLoginSuccess();
    } else {
      setError('Invalid User ID or Password. (User: yawar | Password: yawar123)');
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#070F1E] text-slate-100 flex items-center justify-center p-4 selection:bg-sky-500 selection:text-white">
      {/* Background Ambient Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md bg-[#0B172E] border border-[#1A345E] rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10">
        {/* Brand Logo & Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-950/60">
            <Droplet className="w-9 h-9 text-white fill-white" />
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white uppercase font-sans">
            Aab-e-Noor Billing
          </h1>
          <p className="text-xs text-sky-400 font-medium mt-1">
            Plant Admin & Billing Access
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs text-center font-medium animate-shake">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              User ID
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter User ID (yawar)"
                className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#071120] border border-[#1E3966] text-white text-sm placeholder-slate-500 outline-none focus:border-sky-400 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password (yawar123)"
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#071120] border border-[#1E3966] text-white text-sm placeholder-slate-500 outline-none focus:border-sky-400 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-sky-950/60 transition-all cursor-pointer mt-2"
          >
            <span>Sign In to Billing</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Security badge & Credentials reminder */}
        <div className="mt-6 pt-4 border-t border-[#172E54] flex flex-col items-center justify-center gap-1 text-slate-400 text-[11px]">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Protected · User: yawar</span>
          </div>
          <span className="text-[10px] text-slate-500">
            Page kholne ke liye User: yawar aur Password: yawar123 darj karein
          </span>
        </div>
      </div>
    </div>
  );
};
