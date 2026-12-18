'use client';

import { useState, useEffect, useRef } from 'react';
import { ShiftSchedule, TimeLogEntry } from '@/types/ojt';
import {
  calculateShiftMinutes,
  formatMinutesAsDecimal,
  formatMinutesAsTimer,
} from '@/utils/time';

interface ShiftLoggerCardProps {
  defaultShift: ShiftSchedule;
  selectedDate: string;
  onDateChange: (date: string) => void;
  onAddLog: (entry: TimeLogEntry) => void;
  onPreviewMinutesChange: (minutes: number) => void;
}

export default function ShiftLoggerCard({
  defaultShift,
  selectedDate,
  onDateChange,
  onAddLog,
  onPreviewMinutesChange,
}: ShiftLoggerCardProps) {
  const [morningEnabled, setMorningEnabled] = useState(true);
  const [morningStart, setMorningStart] = useState(defaultShift.morningStart);
  const [morningEnd, setMorningEnd] = useState(defaultShift.morningEnd);

  const [afternoonEnabled, setAfternoonEnabled] = useState(true);
  const [afternoonStart, setAfternoonStart] = useState(
    defaultShift.afternoonStart
  );
  const [afternoonEnd, setAfternoonEnd] = useState(defaultShift.afternoonEnd);

  const [notes, setNotes] = useState('');
  const [justLogged, setJustLogged] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
  const loggingRef = useRef(false);

  const shiftMinutes = calculateShiftMinutes({
    morningEnabled,
    morningStart,
    morningEnd,
    afternoonEnabled,
    afternoonStart,
    afternoonEnd,
  });

  useEffect(() => {
    onPreviewMinutesChange(shiftMinutes);
  }, [shiftMinutes, onPreviewMinutesChange]);

  const handleResetPreset = () => {
    setMorningEnabled(true);
    setMorningStart(defaultShift.morningStart);
    setMorningEnd(defaultShift.morningEnd);
    setAfternoonEnabled(true);
    setAfternoonStart(defaultShift.afternoonStart);
    setAfternoonEnd(defaultShift.afternoonEnd);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loggingRef.current || shiftMinutes <= 0 || !selectedDate) return;

    const newEntry: TimeLogEntry = {
      id: crypto.randomUUID(),
      date: selectedDate,
      morningEnabled,
      morningStart,
      morningEnd,
      afternoonEnabled,
      afternoonStart,
      afternoonEnd,
      minutesRendered: shiftMinutes,
      notes: notes.trim() || undefined,
    };

    loggingRef.current = true;
    setIsLogging(true);

    // Keep the button disabled long enough for the spinner to paint
    // and to absorb a second click before the log is committed.
    window.setTimeout(() => {
      onAddLog(newEntry);
      setNotes('');
      setIsLogging(false);
      setJustLogged(true);
      loggingRef.current = false;
      window.setTimeout(() => setJustLogged(false), 1800);
    }, 600);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card flex h-full flex-col justify-between rounded-[2rem] p-6 sm:p-7"
    >
      <div>
        {/* Header Row */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold tracking-widest text-orange-500">
              Daily Shift Entry
            </p>
            <h2 className="text-lg font-extrabold text-zinc-950">
              Log Rendered Hours
            </h2>
          </div>

          <button
            type="button"
            onClick={handleResetPreset}
            className="rounded-full bg-white/75 px-3 py-1.5 text-xs font-bold text-zinc-600 ring-1 ring-zinc-200/80 transition hover:bg-white hover:text-zinc-950 active:scale-95"
          >
            Reset Preset
          </button>
        </div>

        {/* Borderless Spaced Form Controls */}
        <div className="space-y-5">
          {/* Date Row */}
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="logDate"
              className="text-sm font-bold text-zinc-800"
            >
              Shift Date
            </label>
            <input
              id="logDate"
              type="date"
              required
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="rounded-xl border border-zinc-200/80 bg-white/75 px-3.5 py-2 text-xs font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
            />
          </div>

          {/* Morning Shift */}
          <div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-zinc-900">Morning Shift</p>
                <p className="text-xs font-medium text-zinc-400">
                  AM clock-in & clock-out
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={morningEnabled}
                onClick={() => setMorningEnabled(!morningEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  morningEnabled ? 'bg-orange-500' : 'bg-zinc-300/80'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    morningEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {morningEnabled && (
              <div className="mt-2.5 flex items-center gap-2.5">
                <input
                  type="time"
                  value={morningStart}
                  onChange={(e) => setMorningStart(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200/80 bg-white/75 px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
                />
                <span className="text-xs font-bold text-zinc-400">to</span>
                <input
                  type="time"
                  value={morningEnd}
                  onChange={(e) => setMorningEnd(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200/80 bg-white/75 px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
                />
              </div>
            )}
          </div>

          {/* Afternoon Shift */}
          <div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-zinc-900">
                  Afternoon Shift
                </p>
                <p className="text-xs font-medium text-zinc-400">
                  PM clock-in & clock-out
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={afternoonEnabled}
                onClick={() => setAfternoonEnabled(!afternoonEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  afternoonEnabled ? 'bg-orange-500' : 'bg-zinc-300/80'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    afternoonEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {afternoonEnabled && (
              <div className="mt-2.5 flex items-center gap-2.5">
                <input
                  type="time"
                  value={afternoonStart}
                  onChange={(e) => setAfternoonStart(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200/80 bg-white/75 px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
                />
                <span className="text-xs font-bold text-zinc-400">to</span>
                <input
                  type="time"
                  value={afternoonEnd}
                  onChange={(e) => setAfternoonEnd(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200/80 bg-white/75 px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500 focus:bg-white"
                />
              </div>
            )}
          </div>

          {/* Dedicated Task Note Card */}
          <div className="glass-subcard rounded-2xl border border-zinc-200/80 bg-white/60 p-3.5 transition-colors focus-within:border-orange-500/60 focus-within:bg-white/85">
            <label
              htmlFor="taskNote"
              className="mb-1 block text-[10px] font-extrabold tracking-wider text-zinc-400"
            >
              Task Note
            </label>
            <input
              id="taskNote"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional, e.g., Built API endpoints"
              className="w-full bg-transparent text-xs font-semibold text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Live Shift Total + Action Button */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-zinc-400">
            Session Total
          </p>
          <p className="text-lg font-black tabular-nums text-zinc-950">
            +{formatMinutesAsTimer(shiftMinutes)}{' '}
            <span className="text-xs font-bold text-zinc-400">
              ({formatMinutesAsDecimal(shiftMinutes)} hrs)
            </span>
          </p>
        </div>

        <button
          type="submit"
          disabled={shiftMinutes <= 0 || !selectedDate || isLogging}
          aria-busy={isLogging}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition-all duration-200 active:scale-95 disabled:cursor-not-allowed ${
            isLogging
              ? 'cursor-wait bg-orange-500 opacity-80 shadow-orange-500/25'
              : justLogged
                ? 'bg-zinc-950 opacity-90 shadow-zinc-950/20'
                : 'bg-orange-500 shadow-orange-500/25 hover:bg-orange-600 disabled:opacity-40'
          }`}
        >
          {isLogging ? (
            <>
              <svg
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M12 2a10 10 0 0 1 10 10h-3a7 7 0 0 0-7-7V2z"
                />
              </svg>
              Logging...
            </>
          ) : justLogged ? (
            '✓ Logged!'
          ) : (
            'Log Shift'
          )}
        </button>
      </div>
    </form>
  );
}