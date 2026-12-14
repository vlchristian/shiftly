'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { DayOfWeek, TimeLogEntry, UserSetupConfig } from '@/types/ojt';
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

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function getShiftBreakdown(shift: UserSetupConfig['shift']) {
  const morningMinutes = Math.max(
    0,
    toMinutes(shift.morningEnd) - toMinutes(shift.morningStart)
  );
  const afternoonMinutes = Math.max(
    0,
    toMinutes(shift.afternoonEnd) - toMinutes(shift.afternoonStart)
  );
  const totalMinutes = morningMinutes + afternoonMinutes;
  const decimalHours = Number((totalMinutes / 60).toFixed(2));
  const timerLabel = `${Math.floor(totalMinutes / 60)}h ${String(
    totalMinutes % 60
  ).padStart(2, '0')}m`;

  return { morningMinutes, afternoonMinutes, totalMinutes, decimalHours, timerLabel };
}

interface SetupWizardProps {
  onProfileDeleted?: () => void;
}

export default function SetupWizard({ onProfileDeleted }: SetupWizardProps) {
  const router = useRouter();
  const {
    value: savedConfig,
    setValue: saveConfig,
    removeValue: removeConfig,
    isLoaded,
  } = useLocalStorage<UserSetupConfig>('shiftly_config', DEFAULT_CONFIG);

  const { setValue: saveLogs, removeValue: removeLogs } = useLocalStorage<
    TimeLogEntry[]
  >('shiftly_logs', []);

  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState<UserSetupConfig>(DEFAULT_CONFIG);
  const [logInitialShift, setLogInitialShift] = useState(true);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const hasHydratedRef = useRef(false);

  // Hydrate formData once from savedConfig without overwriting live edits
  useEffect(() => {
    if (!isLoaded || hasHydratedRef.current) return;
    hasHydratedRef.current = true;

    const todayLocal = new Date().toLocaleDateString('en-CA');
    setFormData({
      ...savedConfig,
      startDate: savedConfig.startDate || todayLocal,
    });
  }, [isLoaded, savedConfig]);

  // Close delete modal on Escape key
  useEffect(() => {
    if (!confirmDeleteOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmDeleteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmDeleteOpen]);

  const toggleDay = (day: DayOfWeek) => {
    setFormData((prev) => {
      const exists = prev.workingDays.includes(day);
      const updated = exists
        ? prev.workingDays.filter((d) => d !== day)
        : [...prev.workingDays, day];
      return { ...prev, workingDays: updated };
    });
  };

  const shiftBreakdown = getShiftBreakdown(formData.shift);

  const handleCompleteSetup = (e: React.FormEvent) => {
    e.preventDefault();
    const finalConfig: UserSetupConfig = {
      ...formData,
      username: formData.username.trim() || 'Intern',
      targetHours: Math.max(1, Number(formData.targetHours) || 450),
      isOnboarded: true,
    };

    saveConfig(finalConfig);

    // Log the start date's shift immediately on first-time setup if toggled on
    if (
      !savedConfig.isOnboarded &&
      logInitialShift &&
      shiftBreakdown.totalMinutes > 0 &&
      formData.startDate
    ) {
      const initialEntry: TimeLogEntry = {
        id: crypto.randomUUID(),
        date: formData.startDate,
        morningEnabled: shiftBreakdown.morningMinutes > 0,
        morningStart: formData.shift.morningStart,
        morningEnd: formData.shift.morningEnd,
        afternoonEnabled: shiftBreakdown.afternoonMinutes > 0,
        afternoonStart: formData.shift.afternoonStart,
        afternoonEnd: formData.shift.afternoonEnd,
        minutesRendered: shiftBreakdown.totalMinutes,
      };

      saveLogs((prev) =>
        [initialEntry, ...prev].sort((a, b) => b.date.localeCompare(a.date))
      );
    }

    router.push('/dashboard');
  };

  const handleDeleteProfile = () => {
    removeLogs();
    removeConfig();
    hasHydratedRef.current = false;

    const todayLocal = new Date().toLocaleDateString('en-CA');
    setFormData({
      ...DEFAULT_CONFIG,
      startDate: todayLocal,
    });
    setStep(1);
    setConfirmDeleteOpen(false);
    onProfileDeleted?.();
  };

  if (!isLoaded) {
    return (
      <div className="glass-card w-full max-w-md rounded-3xl p-8">
        <div className="h-64 animate-pulse rounded-2xl bg-zinc-200/60" />
      </div>
    );
  }

  const formattedStartDate = formData.startDate
    ? new Date(`${formData.startDate}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  return (
    <>
      <div className="glass-card w-full max-w-md rounded-3xl p-6 sm:p-8">
        {/* Step Progress Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold tracking-widest text-orange-500">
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
                step === 2 ? 'w-8 bg-orange-500' : 'w-2.5 bg-zinc-300'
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
                  className="mb-1.5 block text-xs font-bold tracking-wide text-zinc-500"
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
                  className="w-full rounded-xl border border-zinc-200/80 bg-white/75 px-4 py-3 text-sm font-semibold text-zinc-950 outline-none transition-all duration-200 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/15"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="targetHours"
                    className="text-xs font-bold tracking-wide text-zinc-500"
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
                  className="w-full rounded-xl border border-zinc-200/80 bg-white/75 px-4 py-3 text-sm font-semibold text-zinc-950 outline-none transition-all duration-200 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/15"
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
                            : 'bg-white/75 text-zinc-600 ring-1 ring-zinc-200/80 hover:bg-white'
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
                Schedule Setup →
              </button>
            </div>
          ) : (
            /* STEP 2: Start Date, Working Days & Standard Shift */
            <form onSubmit={handleCompleteSetup} className="space-y-5">
              <div>
                <label
                  htmlFor="startDate"
                  className="mb-1.5 block text-xs font-bold tracking-wide text-zinc-500"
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
                  className="w-full rounded-xl border border-zinc-200/80 bg-white/75 px-4 py-2.5 text-sm font-semibold text-zinc-950 outline-none transition-all duration-200 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/15"
                />
              </div>

              {/* Working Days Preset */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wide text-zinc-500">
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
                            : 'bg-white/75 text-zinc-500 ring-1 ring-zinc-200/80 hover:bg-white hover:text-zinc-800'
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
                  <span className="text-xs font-bold tracking-wide text-zinc-500">
                    Standard Shift
                  </span>
                  <span className="rounded-md border border-orange-200/70 bg-orange-50 px-2 py-0.5 text-xs font-extrabold text-orange-600">
                    {shiftBreakdown.decimalHours} hrs/day
                  </span>
                </div>

                <div className="space-y-2.5">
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
                      className="rounded-xl border border-zinc-200/80 bg-white/75 px-3 py-1.5 text-xs font-bold text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
                    />
                    <span className="text-xs font-bold text-zinc-400">to</span>
                    <input
                      type="time"
                      value={formData.shift.morningEnd}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          shift: {
                            ...formData.shift,
                            morningEnd: e.target.value,
                          },
                        })
                      }
                      className="rounded-xl border border-zinc-200/80 bg-white/75 px-3 py-1.5 text-xs font-bold text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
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
                      className="rounded-xl border border-zinc-200/80 bg-white/75 px-3 py-1.5 text-xs font-bold text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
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
                      className="rounded-xl border border-zinc-200/80 bg-white/75 px-3 py-1.5 text-xs font-bold text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Log Start Date as First Shift Option (New Profiles Only) */}
              {!savedConfig.isOnboarded && shiftBreakdown.totalMinutes > 0 && (
                <div className="glass-subcard flex items-center justify-between gap-3 rounded-2xl p-3.5">
                  <div>
                    <p className="text-xs font-extrabold text-zinc-900">
                      Log start date as first shift
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-zinc-500">
                      {logInitialShift
                        ? `Adds +${shiftBreakdown.timerLabel} for ${formattedStartDate}`
                        : 'Start with 0 logged hours'}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={logInitialShift}
                    onClick={() => setLogInitialShift((prev) => !prev)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      logInitialShift ? 'bg-orange-500' : 'bg-zinc-300/80'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                        logInitialShift ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 rounded-xl border border-zinc-200 bg-white/80 px-4 py-3 text-sm font-bold text-zinc-600 transition-all duration-150 hover:bg-white hover:text-zinc-950 active:scale-[0.98]"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={formData.workingDays.length === 0}
                  className="w-2/3 rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-orange-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-600 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                >
                  {savedConfig.isOnboarded
                    ? 'Save Changes'
                    : logInitialShift && shiftBreakdown.totalMinutes > 0
                    ? 'Start & Log Shift'
                    : 'Start Tracking'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Delete Existing Profile Option */}
        {savedConfig.isOnboarded && (
          <div className="mt-6 flex items-center justify-between border-t border-zinc-200/70 pt-4">
            <span className="text-xs font-medium text-zinc-400">
              Reset this device
            </span>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="text-xs font-bold text-red-600 transition hover:text-red-700 hover:underline"
            >
              Delete Profile
            </button>
          </div>
        )}
      </div>

      {/* Full-Viewport Portal Modal for Delete Profile Confirmation */}
      {confirmDeleteOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm"
            onClick={() => setConfirmDeleteOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-profile-title"
              className="animate-step-in w-full max-w-sm rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl sm:p-7"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500/10 text-red-600">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                  />
                </svg>
              </div>

              <h3
                id="delete-profile-title"
                className="text-lg font-extrabold text-zinc-950"
              >
                Delete your OJT profile?
              </h3>

              <p className="mt-1.5 text-xs font-medium leading-relaxed text-zinc-500">
                Are you sure you want to delete{' '}
                <span className="font-bold text-zinc-800">
                  {savedConfig.username}
                </span>
                &apos;s profile? This will permanently erase your setup and all
                logged shifts from this browser.
              </p>

              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(false)}
                  className="rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950 active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteProfile}
                  className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm shadow-red-600/20 transition hover:bg-red-700 active:scale-95"
                >
                  Yes, Delete Profile
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}