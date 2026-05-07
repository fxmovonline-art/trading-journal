import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your Trading Journal account to track your trades and analyze your trading performance.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <div className="min-h-screen bg-[#020617] px-4 py-8 text-white flex items-center justify-center">
      <div className="w-full max-w-md space-y-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-10 shadow-2xl backdrop-blur-sm">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-green-500">Welcome to Trading Journal</h2>
          <p className="text-sm text-slate-400">Sign in to track trades, profit, and balance.</p>
        </div>
        <form action="/api/login" method="post" className="mt-8 space-y-6">
          <input type="text" name="username" className="mt-1 block w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all" placeholder="Username" required />
          <input type="password" name="password" className="mt-1 block w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all" placeholder="Password" required />
          <button type="submit" className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/20 hover:bg-blue-500 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200">Sign In</button>
        </form>
        <div className="text-center">
          <p className="text-sm text-slate-400">Don't have an account?</p>
          <Link href="/signup" className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-sm font-bold text-white hover:border-blue-500 hover:bg-slate-800 transition-all duration-200">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}