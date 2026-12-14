'use client';

import Link from 'next/link';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { UserSetupConfig } from '@/types/ojt';

export default function DashboardPage() {
  const { value: config, isLoaded } = useLocalStorage<UserSetupConfig | null>(
    'shiftly_config',
    null
  );

  if (!isLoaded) {
    return (
      <div className="p-8 text-sm font-semibold text-zinc-400">Loading...</div>
    );
  }

  if (!config || !config.isOnboarded) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <p className="text-sm font-bold text-zinc-600">
          No setup data found yet.
        </p>
        <Link
          href="/"
          className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-orange-600"
        >
          Go to Setup
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="animate-fade-up flex items-center justify-between">
        <h1 className="font-[family-name:var(--font-nunito)] text-3xl font-black text-zinc-950">
          shiftly<span className="text-orange-500">.</span>
        </h1>
        <Link
          href="/"
          className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-950"
        >
          Edit Setup
        </Link>
      </div>

      <div
        style={{ animationDelay: '90ms' }}
        className="animate-fade-up mt-6 rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.06)]"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          Welcome back
        </p>
        <h2 className="mt-0.5 text-2xl font-extrabold text-zinc-950">
          {config.username}
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-100 bg-zinc-50/80 p-4">
            <p className="text-xs font-bold text-zinc-400">Target Goal</p>
            <p className="mt-1 text-xl font-black text-orange-500">
              {config.targetHours} hrs
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-100 bg-zinc-50/80 p-4">
            <p className="text-xs font-bold text-zinc-400">Start Date</p>
            <p className="mt-1 text-sm font-extrabold text-zinc-900">
              {config.startDate}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl border border-zinc-100 bg-zinc-50/80 p-4 sm:col-span-1">
            <p className="text-xs font-bold text-zinc-400">Work Week</p>
            <p className="mt-1 text-sm font-extrabold text-zinc-900">
              {config.workingDays.join(', ')}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}