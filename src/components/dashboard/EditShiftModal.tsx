'use client';

import { useState } from 'react';
import { TimeLogEntry } from '@/types/ojt';
import {
  calculateShiftMinutes,
  formatMinutesAsDecimal,
  formatMinutesAsTimer,
} from '@/utils/time';

interface EditShiftModalProps {
  entry: TimeLogEntry;
  onClose: () => void;
  onSave: (updated: TimeLogEntry) => void;
}

export default function EditShiftModal({
  entry,
  onClose,
  onSave,
}: EditShiftModalProps) {
  const [date, setDate] = useState(entry.date);
  const [morningEnabled, setMorningEnabled] = useState(entry.morningEnabled);
  const [morningStart, setMorningStart] = useState(entry.morningStart);
  const [morningEnd, setMorningEnd] = useState(entry.morningEnd);
  const [afternoonEnabled, setAfternoonEnabled] = useState(
    entry.afternoonEnabled
  );
  const [afternoonStart, setAfternoonStart] = useState(entry.afternoonStart);
  const [afternoonEnd, setAfternoonEnd] = useState(entry.afternoonEnd);
  const [notes, setNotes] = useState(entry.notes ?? '');

  const updatedMinutes = calculateShiftMinutes({
    morningEnabled,
    morningStart,
    morningEnd,
    afternoonEnabled,
    afternoonStart,
    afternoonEnd,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (updatedMinutes <= 0 || !date) return;

    onSave({
      ...entry,
      date,
      morningEnabled,
      morningStart,
      morningEnd,
      afternoonEnabled,
      afternoonStart,
      afternoonEnd,
      minutesRendered: updatedMinutes,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-step-in w-full max-w-md rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-2xl sm:p-7"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-orange-500">
              Modify Entry
            </p>
            <h3 className="text-lg font-extrabold text-zinc-950">
              Edit Logged Shift
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full bg-zinc-100 p-2 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-950"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="divide-y divide-zinc-200/80 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/70">
          {/* Date */}
          <div className="flex items-center justify-between px-4 py-3">
            <label
              htmlFor="editShiftDate"
              className="text-sm font-bold text-zinc-800"
            >
              Shift Date
            </label>
            <input
              id="editShiftDate"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold tabular-nums text-zinc-900 outline-none focus:border-orange-500"
            />
          </div>

          {/* Morning */}
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-zinc-900">
                Morning Shift
              </span>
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
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none focus:border-orange-500"
                />
                <span className="text-xs font-bold text-zinc-400">to</span>
                <input
                  type="time"
                  value={morningEnd}
                  onChange={(e) => setMorningEnd(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none focus:border-orange-500"
                />
              </div>
            )}
          </div>

          {/* Afternoon */}
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-zinc-900">
                Afternoon Shift
              </span>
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
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none focus:border-orange-500"
                />
                <span className="text-xs font-bold text-zinc-400">to</span>
                <input
                  type="time"
                  value={afternoonEnd}
                  onChange={(e) => setAfternoonEnd(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-sm font-bold tabular-nums text-zinc-900 outline-none focus:border-orange-500"
                />
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="px-4 py-3">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Task note (optional)"
              className="w-full bg-transparent text-xs font-semibold text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Updated Total
            </p>
            <p className="text-base font-black tabular-nums text-zinc-950">
              {formatMinutesAsTimer(updatedMinutes)}{' '}
              <span className="text-xs font-bold text-zinc-400">
                ({formatMinutesAsDecimal(updatedMinutes)}h)
              </span>
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updatedMinutes <= 0}
              className="rounded-full bg-orange-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm shadow-orange-500/25 transition hover:bg-orange-600 disabled:opacity-40"
            >
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}