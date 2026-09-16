'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Film, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function AdminLoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn(email, password);
    if (res.error) {
      setError(res.error.message || 'Invalid login credentials');
      setLoading(false);
    } else {
      router.push('/admin');
    }
  };

  const fillDemo = () => {
    setEmail('shivam@fons.com');
    setPassword('editor2026!');
  };

  return (
    <div className="relative min-h-screen bg-[#141414] flex flex-col justify-between selection:bg-[#008CFF] selection:text-white">
      {/* Background cinematic overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25 filter blur-[2px]"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1920&auto=format&fit=crop&q=80')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black" />

      {/* Top Navbar Brand */}
      <header className="relative z-10 px-6 sm:px-12 py-6 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center space-x-2 group">
          <span className="font-netflix text-3xl sm:text-4xl tracking-wider text-[#008CFF] drop-shadow">
            FONS
          </span>
        </Link>
        <Link
          href="/"
          className="text-xs font-semibold text-zinc-300 hover:text-white px-3 py-1.5 rounded border border-white/20 bg-black/40 hover:bg-black/60 transition-colors"
        >
          Exit to Portfolio
        </Link>
      </header>

      {/* Netflix Center Sign-In Box */}
      <div className="relative z-10 w-full max-w-[450px] mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="rounded-lg bg-black/75 border border-white/[0.08] shadow-2xl p-5 sm:p-10 space-y-6 backdrop-blur-sm">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Sign In
            </h1>
            <p className="text-xs text-zinc-400">
              FONS Studio & Portfolio Control
            </p>
          </div>

          {error && (
            <div className="p-3 rounded bg-[#e87c03]/20 border border-[#e87c03]/40 flex items-center space-x-2 text-xs text-[#ffa00a]">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <input
                type="email"
                required
                placeholder="Email or phone number"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 rounded bg-[#333333] border-0 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] placeholder-zinc-400 transition-colors min-h-[44px]"
              />
            </div>

            <div className="space-y-1">
              <input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 rounded bg-[#333333] border-0 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] placeholder-zinc-400 transition-colors min-h-[44px]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded bg-[#008CFF] hover:bg-[#0077db] text-white font-bold text-sm uppercase tracking-wider transition-all disabled:opacity-50 mt-2 shadow-lg shadow-[#008CFF]/20 min-h-[44px] flex items-center justify-center"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-[#333333] border-0 text-[#008CFF] focus:ring-0 accent-[#008CFF]"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={fillDemo}
                className="hover:underline text-zinc-300 hover:text-white"
              >
                Need 1-Click Demo?
              </button>
            </div>
          </form>

          {/* Quick 1-Click Demo Credentials */}
          <div className="pt-2">
            <button
              type="button"
              onClick={fillDemo}
              className="w-full py-3 px-3 rounded bg-[#222222] hover:bg-[#2b2b2b] text-xs text-zinc-300 hover:text-white border border-white/10 flex items-center justify-center space-x-2 transition-colors min-h-[44px]"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Autofill Shivam Demo Credentials</span>
            </button>
          </div>

          <div className="pt-4 space-y-3 text-xs text-zinc-400 border-t border-white/10">
            <p>
              New to FONS?{' '}
              <Link href="/admin/signup" className="text-white hover:underline font-medium">
                Sign up now.
              </Link>
            </p>
            <p className="text-[11px] text-zinc-500 leading-normal">
              This admin area is protected by Google reCAPTCHA to ensure you&apos;re not a bot.
            </p>
          </div>
        </div>
      </div>

      {/* Simple Netflix Footer */}
      <footer className="relative z-10 bg-black/75 border-t border-white/10 py-6 px-6 sm:px-12 text-zinc-500 text-xs text-center sm:text-left">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>Questions? Call Shivam: shivam.workroom@gmail.com</p>
          <div className="flex items-center space-x-4 text-[11px]">
            <Link href="/" className="hover:underline">Home</Link>
            <Link href="/admin/login" className="hover:underline">Admin Login</Link>
            <span>Privacy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

