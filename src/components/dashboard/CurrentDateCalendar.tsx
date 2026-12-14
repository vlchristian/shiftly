'use client';

import { useState, useEffect, useMemo } from 'react';
import { DayOfWeek, TimeLogEntry } from '@/types/ojt';

interface CurrentDateCalendarProps {
  logs: TimeLogEntry[];
  workingDays: DayOfWeek[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

const WEEKDAY_LABELS: DayOfWeek[] = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];

export default function CurrentDateCalendar({
  logs,
  workingDays,
  selectedDate,
  onSelectDate,
}: CurrentDateCalendarProps) {
  const [todayStr, setTodayStr] = useState('');
  const [viewDate, setViewDate] = useState<Date | null>(null);

  useEffect(() => {
    const now = new Date();
    setTodayStr(now.toLocaleDateString('en-CA'));
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
  }, []);

  const loggedDatesSet = useMemo(() => {
    return new Set(logs.map((l) => l.date));
  }, [logs]);

  if (!viewDate || !todayStr) {
    return (
      <div className="h-80 animate-pulse rounded-[2rem] border border-zinc-200/90 bg-white p-6" />
    );
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthTitle = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const formattedTodayBanner = new Date(`${todayStr}T00:00:00`).toLocaleDateString(
    'en-US',
    {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }
  );

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleJumpToday = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    onSelectDate(todayStr);
  };

  const leadingBlanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <section className="flex h-full flex-col justify-between rounded-[2rem] border border-zinc-200/90 bg-white p-6 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.06)]">
      <div>
        {/* Current Date Highlight Banner */}
        <div className="mb-4 flex items-center justify-between rounded-2xl bg-zinc-950 px-4 py-3 text-white">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-orange-400">
              Current Date
            </p>
            <p className="mt-0.5 text-sm font-extrabold">
              {formattedTodayBanner}
            </p>
          </div>
          <button
            type="button"
            onClick={handleJumpToday}
            className="rounded-full bg-zinc-800 px-3 py-1 text-[11px] font-bold text-zinc-200 transition hover:bg-orange-500 hover:text-white"
          >
            Today
          </button>
        </div>

        {/* Month Navigation */}
        <div className="mb-3 flex items-center justify-between px-1">
          <h3 className="text-sm font-extrabold text-zinc-950">{monthTitle}</h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="mb-1.5 grid grid-cols-7 text-center">
          {WEEKDAY_LABELS.map((day) => (
            <span
              key={day}
              className="text-[11px] font-extrabold uppercase text-zinc-400"
            >
              {day.slice(0, 2)}
            </span>
          ))}
        </div>

        {/* Day Cells */}
        <div className="grid grid-cols-7 gap-1">
          {leadingBlanks.map((blank) => (
            <div key={`blank-${blank}`} className="h-9" />
          ))}

          {monthDays.map((dayNum) => {
            const dateStr = `${year}-${String(month + 1).padStart(
              2,
              '0'
            )}-${String(dayNum).padStart(2, '0')}`;
            const dayOfWeek =
              WEEKDAY_LABELS[new Date(year, month, dayNum).getDay()];
            const isWorkday = workingDays.includes(dayOfWeek);
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDate;
            const hasLog = loggedDatesSet.has(dateStr);

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => onSelectDate(dateStr)}
                title={`Select ${dateStr}`}
                className={`relative flex h-9 flex-col items-center justify-center rounded-xl text-xs font-extrabold tabular-nums transition-all ${
                  isToday
                    ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/30'
                    : isSelected
                    ? 'bg-zinc-900 text-white'
                    : isWorkday
                    ? 'text-zinc-800 hover:bg-zinc-100'
                    : 'text-zinc-400 hover:bg-zinc-100'
                }`}
              >
                <span>{dayNum}</span>
                {hasLog && (
                  <span
                    className={`absolute bottom-1 h-1 w-1 rounded-full ${
                      isToday ? 'bg-white' : 'bg-orange-500'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] font-semibold text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          Today / Logged
        </span>
        <span>Tap date to log</span>
      </div>
    </section>
  );
}