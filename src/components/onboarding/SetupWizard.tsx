'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DayOfWeek, UserSetupConfig } from '@/types/ojt';
import { useLocalStorage } from '@/hooks/useLocalStorage';

const ALL_DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOUR_PRESETS = [300, 450,500, 600];

const DEFAULT_CONFIG: UserSetupConfig = {
  username: 'Intern',
  targetHours: 450,
  startDate: '',
  workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  shift: {
    morningStart: '08:00',
    morningEnd: '12:00',
    afternoonStart: '13:00',
    afternoonEnd: '17:00',
  },
  isOnboarded: false,
};

function calculateDailyHours(shift: UserSetupConfig['shift']): number {
  const toMinutes = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  const morning = Math.max(0, toMinutes(shift.morningEnd) - toMinutes(shift.morningStart));
  const afternoon = Math.max(0, toMinutes(shift.afternoonEnd) - toMinutes(shift.afternoonStart));
  return Number(((morning + afternoon) / 60).toFixed(2));
}

export default function SetupWizard() {
  const router = useRouter();
  const { value: savedConfig, setValue: saveConfig, isLoaded } =
    useLocalStorage<UserSetupConfig>('shiftly_config', DEFAULT_CONFIG);

  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState<UserSetupConfig>(DEFAULT_CONFIG);

  // Sync saved config or initialize today's local date once mounted
  useEffect(() => {
    if (!isLoaded) return;

    const todayLocal = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
    setFormData({
      ...savedConfig,
      startDate: savedConfig.startDate || todayLocal,
    });
  }, [isLoaded, savedConfig]);

  const toggleDay = (day: DayOfWeek) => {
    setFormData((prev) => {
      const exists = prev.workingDays.includes(day);
      const updated = exists
        ? prev.workingDays.filter((d) => d !== day)
        : [...prev.workingDays, day];
      return { ...prev, workingDays: updated };
    });
  };

  const handleCompleteSetup = (e: React.FormEvent) => {
    e.preventDefault();
    const finalConfig: UserSetupConfig = {
      ...formData,
      username: formData.username.trim() || 'Intern',
      targetHours: Math.max(1, Number(formData.targetHours) || 486),
      isOnboarded: true,
    };
    saveConfig(finalConfig);
    router.push('/dashboard');
  };

  if (!isLoaded) {
    return (
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  const dailyHours = calculateDailyHours(formData.shift);

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
      {/* Returning User Shortcut */}
      {savedConfig.isOnboarded && (
        <div className="mb-5 flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <span>Saved profile found ({savedConfig.username})</span>
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className="underline decoration-emerald-500 underline-offset-2 hover:text-emerald-950"
          >
            Open Tracker →
          </button>
        </div>
      )}

      {/* Step Progress Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Step {step} of 2
          </p>
          <h2 className="text-lg font-extrabold text-slate-900">
            {step === 1 ? 'Your OJT Profile' : 'Schedule & Shift Preset'}
          </h2>
        </div>
        <div className="flex gap-1.5">
          <span
            className={`h-2 w-8 rounded-full transition-colors ${
              step >= 1 ? 'bg-emerald-500' : 'bg-slate-200'
            }`}
          />
          <span
            className={`h-2 w-8 rounded-full transition-colors ${
              step === 2 ? 'bg-emerald-500' : 'bg-slate-200'
            }`}
          />
        </div>
      </div>

      {step === 1 ? (
        /* STEP 1: Username & Required Hours */
        <div className="space-y-5">
          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-sm font-bold text-slate-700"
            >
              Display Name
            </label>
            <input
              id="username"
              type="text"
              value={formData.username}
              onFocus={(e) => e.target.select()}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              placeholder="e.g., Juan Dela Cruz"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="targetHours"
                className="text-sm font-bold text-slate-700"
              >
                Required OJT Hours
              </label>
              <span className="text-xs font-medium text-slate-400">
                Editable anytime
              </span>
            </div>
            <input
              id="targetHours"
              type="number"
              min={1}
              max={5000}
              value={formData.targetHours}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  targetHours: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />

            {/* Quick Hour Presets */}
            <div className="mt-2.5 flex flex-wrap gap-2">
              {HOUR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, targetHours: preset })
                  }
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    formData.targetHours === preset
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {preset} hrs
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            disabled={!formData.username.trim() || formData.targetHours <= 0}
            className="mt-2 w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next: Schedule Setup →
          </button>
        </div>
      ) : (
        /* STEP 2: Start Date, Working Days & Standard Shift */
        <form onSubmit={handleCompleteSetup} className="space-y-5">
          <div>
            <label
              htmlFor="startDate"
              className="mb-1.5 block text-sm font-bold text-slate-700"
            >
              Start Date
            </label>
            <input
              id="startDate"
              type="date"
              required
              value={formData.startDate}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          {/* Working Days Preset */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700">
                Working Days
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {formData.workingDays.length} days/week
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {ALL_DAYS.map((day) => {
                const active = formData.workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`rounded-xl py-2 text-xs font-extrabold transition ${
                      active
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Standard Shift Blocks */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700">
                Standard Shift
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                {dailyHours} hrs/day
              </span>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="w-20 text-xs font-bold text-slate-500">
                  Morning
                </span>
                <input
                  type="time"
                  value={formData.shift.morningStart}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shift: { ...formData.shift, morningStart: e.target.value },
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                />
                <span className="text-xs font-bold text-slate-400">to</span>
                <input
                  type="time"
                  value={formData.shift.morningEnd}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shift: { ...formData.shift, morningEnd: e.target.value },
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="w-20 text-xs font-bold text-slate-500">
                  Afternoon
                </span>
                <input
                  type="time"
                  value={formData.shift.afternoonStart}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shift: {
                        ...formData.shift,
                        afternoonStart: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                />
                <span className="text-xs font-bold text-slate-400">to</span>
                <input
                  type="time"
                  value={formData.shift.afternoonEnd}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shift: { ...formData.shift, afternoonEnd: e.target.value },
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-1/3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              ← Back
            </button>
            <button
              type="submit"
              disabled={formData.workingDays.length === 0}
              className="w-2/3 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Start Tracking
            </button>
          </div>
        </form>
      )}
    </div>
  );
}