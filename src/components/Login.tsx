import React, { useState } from 'react';
import { ShieldCheck, Lock, User, PlusCircle, AlertCircle } from 'lucide-react';
import { PharmacySettings } from '../types';

interface LoginProps {
  onLoginSuccess: (username: string) => void;
  settings: PharmacySettings;
}

export default function Login({ onLoginSuccess, settings }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === 'admin' && password === 'admin') {
      setError('');
      onLoginSuccess('admin');
    } else {
      setError('Invalid username or password! (Default: admin / admin)');
    }
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-50 flex flex-col md:flex-row items-center justify-center p-4 selection:bg-emerald-200">
      {/* Visual Welcome Board */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-8 text-white relative overflow-hidden">
          {/* Subtle abstract pill layout */}
          <div className="absolute -right-16 -top-16 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -left-12 -bottom-12 w-32 h-32 bg-emerald-500/20 rounded-full blur-xl" />
          
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl inline-flex">
              <ShieldCheck className="h-7 w-7 text-emerald-100" />
            </div>
            <span className="font-sans text-xs tracking-widest font-bold uppercase text-emerald-200">
              Secured Portal
            </span>
          </div>
          
          <h1 className="text-2xl font-bold font-sans tracking-tight">{settings.pharmacyName}</h1>
          <p className="text-emerald-100/80 text-sm mt-1">Pharmacy Management System • Pakistan Port</p>
        </div>

        {/* Login Form body */}
        <div className="p-8">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-800">Welcome Back</h2>
            <p className="text-xs text-slate-500 mt-0.5">Please sign in to access products, inventory, and POS operations.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="username-field" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="h-4 w-4" />
                </span>
                <input
                  id="username-field"
                  type="text"
                  required
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password-field" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="password-field"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all font-mono"
                />
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl text-sm transition-all shadow-sm shadow-emerald-600/15 flex items-center justify-center gap-2 hover:translate-y-[-1px] active:translate-y-0 cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>

          {/* Quick instructions box to ease setup */}
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <div className="inline-block p-3 bg-teal-50/50 rounded-xl border border-teal-100/50 max-w-xs text-left">
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-800 block mb-1">
                Demo Credentials
              </span>
              <p className="text-[11px] font-mono text-teal-700 leading-relaxed">
                Username: <strong className="font-semibold select-all">admin</strong><br />
                Password: <strong className="font-semibold select-all">admin</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
