'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  AlertCircle,
  Eye,
  EyeOff,
  Zap,
  CheckCircle2
} from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Check if session is already active
  useEffect(() => {
    fetch('/api/admin/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.authenticated) {
          window.location.href = '/admin';
        }
      })
      .catch(() => {});
  }, []);

  const doLogin = async (userIdentifier: string, userPassword: string) => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userIdentifier, password: userPassword })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed. Please check credentials.');
      }

      setLoginSuccess(true);
      // Hard navigation to guarantee fresh cookies and zero Next.js router cache issues
      window.location.href = '/admin';
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setErrorMessage(msg);
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter your staff username/email and password.');
      return;
    }
    await doLogin(email, password);
  };

  const handleDirectLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    doLogin(demoEmail, demoPass);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col justify-center items-center p-4 font-sans selection:bg-[#0071e3] selection:text-white">
      <div className="max-w-md w-full space-y-6">
        {/* Logo & Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-3xl bg-[#1d1d1f] flex items-center justify-center text-amber-300 font-serif font-bold text-2xl mx-auto shadow-md border border-black/10">
            आ
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1d1d1f]">Aarunodya Residency</h1>
            <p className="text-xs text-[#86868b] mt-0.5">
              Bhakt Niwas Operations Console • Pandharpur
            </p>
          </div>
        </div>

        {/* Login Box */}
        <div className="bg-white border border-black/[0.08] rounded-3xl p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] space-y-5">
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {loginSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Login successful! Opening PMS dashboard...</span>
            </div>
          )}

          {/* 1-Click Fast Login Cards */}
          <div className="space-y-2 bg-[#f5f5f7] p-3.5 rounded-2xl border border-black/[0.04]">
            <div className="flex items-center space-x-1.5 text-[11px] font-bold text-[#1d1d1f] uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>1-Click Instant Staff Login</span>
            </div>
            <p className="text-[11px] text-[#86868b]">
              Tap any role below to sign in immediately without typing passwords:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleDirectLogin('appasaheb@aarunodya.com', 'Admin@12345')}
                className="p-3 rounded-xl bg-white border border-black/[0.06] hover:border-[#0071e3] hover:shadow-sm text-left transition-all active:scale-[0.98] disabled:opacity-50"
              >
                <strong className="block text-[#1d1d1f] text-xs font-semibold">Appasaheb Malve</strong>
                <span className="text-[10px] text-[#0071e3] font-medium block">Owner / Super Admin</span>
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleDirectLogin('frontdesk@aarunodya.com', 'Desk@12345')}
                className="p-3 rounded-xl bg-white border border-black/[0.06] hover:border-[#0071e3] hover:shadow-sm text-left transition-all active:scale-[0.98] disabled:opacity-50"
              >
                <strong className="block text-[#1d1d1f] text-xs font-semibold">Reception Desk</strong>
                <span className="text-[10px] text-emerald-700 font-medium block">Front Desk Officer</span>
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-black/[0.06]" />
            <span className="flex-shrink mx-3 text-[10px] uppercase font-semibold text-[#86868b]">
              Or Sign In With Credentials
            </span>
            <div className="flex-grow border-t border-black/[0.06]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#86868b] mb-1 font-semibold">
                Email, Username, or Mobile
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#86868b] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="admin or 8530000820 or email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 bg-[#f5f5f7] border border-black/[0.08] rounded-2xl pl-10 pr-4 text-xs font-medium text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                />
              </div>
              <span className="text-[10px] text-[#86868b] block mt-1">
                Accepts: <code className="bg-stone-100 px-1 py-0.5 rounded font-mono">admin</code>, <code className="bg-stone-100 px-1 py-0.5 rounded font-mono">8530000820</code>, or <code className="bg-stone-100 px-1 py-0.5 rounded font-mono">appasaheb@aarunodya.com</code>
              </span>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#86868b] mb-1 font-semibold">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#86868b] absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Admin@12345 or admin"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 bg-[#f5f5f7] border border-black/[0.08] rounded-2xl pl-10 pr-10 text-xs font-medium text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-[#86868b] hover:text-[#1d1d1f] p-0.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-[#0071e3] hover:bg-[#0077ed] text-white rounded-2xl text-xs font-semibold tracking-tight transition-all flex items-center justify-center space-x-2 shadow-sm active:scale-95 disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isLoading ? 'Signing In…' : 'Sign In to PMS Console'}</span>
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs text-[#0071e3] hover:underline font-medium"
          >
            ← Return to Aarunodya Residency Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
