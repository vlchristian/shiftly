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
    return <div className="p-8 text-sm font-semibold text-slate-500">Loading...</div>;
  }

  if (!config || !config.isOnboarded) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <p className="text-sm font-bold text-slate-600">No setup data found yet.</p>
        <Link
          href="/"
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white"
        >
          Go to Setup
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-[family-name:var(--font-nunito)] text-3xl font-black text-slate-900">
          shiftly<span className="text-emerald-500">.</span>
        </h1>
        <Link
          href="/"
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Edit Setup
        </Link>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-slate-500">Welcome back,</p>
        <h2 className="text-2xl font-extrabold text-slate-900">{config.username}</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-bold text-slate-400">Target Goal</p>
            <p className="mt-1 text-xl font-black text-emerald-600">
              {config.targetHours} hrs
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-bold text-slate-400">Start Date</p>
            <p className="mt-1 text-sm font-extrabold text-slate-800">
              {config.startDate}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl bg-slate-50 p-4 sm:col-span-1">
            <p className="text-xs font-bold text-slate-400">Work Week</p>
            <p className="mt-1 text-sm font-extrabold text-slate-800">
              {config.workingDays.join(', ')}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}