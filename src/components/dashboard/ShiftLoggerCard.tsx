'use client';

import { useState, useEffect } from 'react';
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
    if (shiftMinutes <= 0 || !selectedDate) return;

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

    onAddLog(newEntry);
    setNotes('');
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 1800);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-full flex-col justify-between rounded-[2rem] border border-zinc-200/90 bg-white p-6 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.06)] sm:p-7"
    >
      <div>
        {/* Header Row */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-orange-500">
              Daily Shift Entry
            </p>
            <h2 className="text-lg font-extrabold text-zinc-950">
              Log Rendered Hours
            </h2>
          </div>

          <button
            type="button"
            onClick={handleResetPreset}
            className="rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-bold text-zinc-600 transition hover:bg-zinc-200/80 hover:text-zinc-950 active:scale-95"
          >
            Reset Preset
          </button>
        </div>

        {/* iOS Grouped Settings Container */}
        <div className="divide-y divide-zinc-200/80 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/70">
          {/* Date Row */}
          <div className="flex items-center justify-between px-4 py-3">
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
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500"
            />
          </div>

          {/* Morning Shift Row */}
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-zinc-900">Morning Shift</p>
                <p className="text-xs font-medium text-zinc-400">
                  AM clock-in & clock-out
                </p>
              </div>

              {/* iOS Pill Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={morningEnabled}
                onClick={() => setMorningEnabled(!morningEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  morningEnabled ? 'bg-orange-500' : 'bg-zinc-300'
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
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="time"
                  value={morningStart}
                  onChange={(e) => setMorningStart(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500"
                />
                <span className="text-xs font-bold text-zinc-400">to</span>
                <input
                  type="time"
                  value={morningEnd}
                  onChange={(e) => setMorningEnd(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500"
                />
              </div>
            )}
          </div>

          {/* Afternoon Shift Row */}
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-zinc-900">
                  Afternoon Shift
                </p>
                <p className="text-xs font-medium text-zinc-400">
                  PM clock-in & clock-out
                </p>
              </div>

              {/* iOS Pill Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={afternoonEnabled}
                onClick={() => setAfternoonEnabled(!afternoonEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  afternoonEnabled ? 'bg-orange-500' : 'bg-zinc-300'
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
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="time"
                  value={afternoonStart}
                  onChange={(e) => setAfternoonStart(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500"
                />
                <span className="text-xs font-bold text-zinc-400">to</span>
                <input
                  type="time"
                  value={afternoonEnd}
                  onChange={(e) => setAfternoonEnd(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none transition focus:border-orange-500"
                />
              </div>
            )}
          </div>

          {/* Optional Accomplishment Note */}
          <div className="px-4 py-3">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Task note (optional, e.g., Built API endpoints)"
              className="w-full bg-transparent text-xs font-semibold text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Live Shift Total + Action Button */}
      <div className="mt-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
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
          disabled={shiftMinutes <= 0 || !selectedDate}
          className={`rounded-full px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
            justLogged
              ? 'bg-zinc-950 shadow-zinc-950/20'
              : 'bg-orange-500 shadow-orange-500/25 hover:bg-orange-600'
          }`}
        >
          {justLogged ? '✓ Logged!' : 'Log Shift'}
        </button>
      </div>
    </form>
  );
}