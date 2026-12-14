'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DayOfWeek, UserSetupConfig } from '@/types/ojt';
import { useLocalStorage } from '@/hooks/useLocalStorage';

const ALL_DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOUR_PRESETS = [300, 450, 500, 600];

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

  useEffect(() => {
    if (!isLoaded) return;

    const todayLocal = new Date().toLocaleDateString('en-CA');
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
      <div className="w-full max-w-md rounded-3xl border border-zinc-200/90 bg-white p-8 shadow-sm">
        <div className="h-64 animate-pulse rounded-2xl bg-zinc-100" />
      </div>
    );
  }

  const dailyHours = calculateDailyHours(formData.shift);

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.08)] sm:p-8">
      {/* Returning User Shortcut */}
      {savedConfig.isOnboarded && (
        <div className="mb-5 flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-700">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Saved profile ({savedConfig.username})
          </span>
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className="font-bold text-orange-600 transition hover:text-orange-700"
          >
            Open Tracker →
          </button>
        </div>
      )}

      {/* Step Progress Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-orange-500">
            Step 0{step} / 02
          </p>
          <h2 className="mt-0.5 text-lg font-extrabold text-zinc-950">
            {step === 1 ? 'Your OJT Profile' : 'Schedule & Shift Preset'}
          </h2>
        </div>

        {/* Animated Morphing Step Pills */}
        <div className="flex items-center gap-1.5">
          <span
            className={`h-2 rounded-full transition-all duration-300 ${
              step === 1 ? 'w-8 bg-orange-500' : 'w-2.5 bg-zinc-900'
            }`}
          />
          <span
            className={`h-2 rounded-full transition-all duration-300 ${
              step === 2 ? 'w-8 bg-orange-500' : 'w-2.5 bg-zinc-200'
            }`}
          />
        </div>
      </div>

      {/* Keyed Container for Smooth Step Transitions */}
      <div key={step} className="animate-step-in">
        {step === 1 ? (
          /* STEP 1: Username & Required Hours */
          <div className="space-y-5">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-zinc-500"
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
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm font-semibold text-zinc-950 outline-none transition-all duration-200 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/15"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="targetHours"
                  className="text-xs font-bold uppercase tracking-wide text-zinc-500"
                >
                  Required OJT Hours
                </label>
                <span className="text-xs font-medium text-zinc-400">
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
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm font-semibold text-zinc-950 outline-none transition-all duration-200 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/15"
              />

              {/* Quick Hour Presets */}
              <div className="mt-2.5 flex flex-wrap gap-2">
                {HOUR_PRESETS.map((preset) => {
                  const isSelected = formData.targetHours === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, targetHours: preset })
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-150 active:scale-95 ${
                        isSelected
                          ? 'bg-zinc-950 text-white shadow-sm'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80'
                      }`}
                    >
                      {preset} hrs
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              disabled={!formData.username.trim() || formData.targetHours <= 0}
              className="mt-2 w-full rounded-xl bg-zinc-950 px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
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
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-zinc-500"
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
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-2.5 text-sm font-semibold text-zinc-950 outline-none transition-all duration-200 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/15"
              />
            </div>

            {/* Working Days Preset */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                  Working Days
                </span>
                <span className="text-xs font-semibold text-zinc-400">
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
                      className={`rounded-xl py-2 text-xs font-extrabold transition-all duration-150 active:scale-95 ${
                        active
                          ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/25'
                          : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200/80 hover:text-zinc-800'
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
                <span className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                  Standard Shift
                </span>
                <span className="rounded-md border border-orange-200/70 bg-orange-50 px-2 py-0.5 text-xs font-extrabold text-orange-600">
                  {dailyHours} hrs/day
                </span>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-zinc-200/90 bg-zinc-50/80 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-20 text-xs font-bold text-zinc-500">
                    Morning
                  </span>
                  <input
                    type="time"
                    value={formData.shift.morningStart}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shift: {
                          ...formData.shift,
                          morningStart: e.target.value,
                        },
                      })
                    }
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-900 outline-none transition focus:border-orange-500"
                  />
                  <span className="text-xs font-bold text-zinc-400">to</span>
                  <input
                    type="time"
                    value={formData.shift.morningEnd}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shift: { ...formData.shift, morningEnd: e.target.value },
                      })
                    }
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-900 outline-none transition focus:border-orange-500"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="w-20 text-xs font-bold text-zinc-500">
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
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-900 outline-none transition focus:border-orange-500"
                  />
                  <span className="text-xs font-bold text-zinc-400">to</span>
                  <input
                    type="time"
                    value={formData.shift.afternoonEnd}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shift: {
                          ...formData.shift,
                          afternoonEnd: e.target.value,
                        },
                      })
                    }
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-900 outline-none transition focus:border-orange-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-bold text-zinc-600 transition-all duration-150 hover:bg-zinc-50 hover:text-zinc-950 active:scale-[0.98]"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={formData.workingDays.length === 0}
                className="w-2/3 rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-orange-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-600 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                Start Tracking
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}