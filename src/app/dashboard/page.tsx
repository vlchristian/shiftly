'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { TimeLogEntry, UserSetupConfig } from '@/types/ojt';
import { estimateFinishDate } from '@/utils/time';
import { exportLogsToCsv, parseCsvToLogs } from '@/utils/csv';
import OjtTimerDial from '@/components/dashboard/OjtTimerDial';
import ShiftLoggerCard from '@/components/dashboard/ShiftLoggerCard';
import CurrentDateCalendar from '@/components/dashboard/CurrentDateCalendar';
import LogHistoryList from '@/components/dashboard/LogHistoryList';

export default function DashboardPage() {
  const { value: config, isLoaded: configLoaded } =
    useLocalStorage<UserSetupConfig | null>('shiftly_config', null);

  const {
    value: logs,
    setValue: setLogs,
    isLoaded: logsLoaded,
  } = useLocalStorage<TimeLogEntry[]>('shiftly_logs', []);

  const [previewAddMinutes, setPreviewAddMinutes] = useState(0);
  const [selectedDate, setSelectedDate] = useState('');
  const [csvStatus, setCsvStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedDate(new Date().toLocaleDateString('en-CA'));
  }, []);

  const renderedMinutes = useMemo(
    () => logs.reduce((sum, item) => sum + item.minutesRendered, 0),
    [logs]
  );

  if (!configLoaded || !logsLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-zinc-400">
        Loading shiftly...
      </div>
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
          className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-orange-600"
        >
          Go to Setup
        </Link>
      </div>
    );
  }

  const targetMinutes = config.targetHours * 60;
  const remainingMinutes = Math.max(0, targetMinutes - renderedMinutes);
  const estimatedFinish = estimateFinishDate(
    remainingMinutes,
    config.shift,
    config.workingDays
  );

  const showToast = (msg: string) => {
    setCsvStatus(msg);
    setTimeout(() => setCsvStatus(null), 3000);
  };

  const handleAddLog = (entry: TimeLogEntry) => {
    setLogs((prev) =>
      [entry, ...prev].sort((a, b) => b.date.localeCompare(a.date))
    );
  };

  const handleUpdateLog = (updated: TimeLogEntry) => {
    setLogs((prev) =>
      prev
        .map((item) => (item.id === updated.id ? updated : item))
        .sort((a, b) => b.date.localeCompare(a.date))
    );
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleBulkDeleteLogs = (ids: string[]) => {
    const idSet = new Set(ids);
    setLogs((prev) => prev.filter((item) => !idSet.has(item.id)));
  };

  const handleExportCsv = () => {
    if (logs.length === 0) {
      showToast('No shifts to export yet.');
      return;
    }
    exportLogsToCsv(logs, config.username);
    showToast(`Exported ${logs.length} shifts to CSV.`);
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const imported = parseCsvToLogs(text);

      if (imported.length === 0) {
        showToast('No valid shift entries found in CSV.');
        return;
      }

      setLogs((prev) => {
        const mergedMap = new Map<string, TimeLogEntry>();
        prev.forEach((item) => mergedMap.set(item.id, item));
        imported.forEach((item) => mergedMap.set(item.id, item));
        return Array.from(mergedMap.values()).sort((a, b) =>
          b.date.localeCompare(a.date)
        );
      });

      showToast(`Imported ${imported.length} shift entries.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to import CSV file.';
      showToast(message);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Header with CSV Backup & Import */}
      <header className="animate-fade-up mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-nunito)] text-3xl font-black tracking-tight text-zinc-950">
            shiftly<span className="text-orange-500">.</span>
          </h1>
          <p className="text-xs font-semibold text-zinc-400">
            Username: <span className="text-zinc-700">{config.username}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {csvStatus && (
            <span className="rounded-full bg-zinc-950 px-3.5 py-1.5 text-xs font-bold text-orange-400">
              {csvStatus}
            </span>
          )}

          {/* Export CSV */}
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:text-zinc-950 active:scale-95"
          >
            <svg
              className="h-3.5 w-3.5 text-orange-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"
              />
            </svg>
            Export CSV
          </button>

          {/* Import CSV */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:text-zinc-950 active:scale-95"
          >
            <svg
              className="h-3.5 w-3.5 text-zinc-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M17 8l-5-5-5 5M12 3v12"
              />
            </svg>
            Import CSV
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleImportCsv}
            className="hidden"
          />

          <Link
            href="/?edit=true"
            className="rounded-full bg-zinc-950 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-zinc-800"
          >
            Edit Setup
          </Link>
        </div>
      </header>

      {/* Top Row: Horizontal Timer Dial + Shift Logger */}
      <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
        <div style={{ animationDelay: '60ms' }} className="animate-fade-up">
          <OjtTimerDial
            targetMinutes={targetMinutes}
            renderedMinutes={renderedMinutes}
            previewAddMinutes={previewAddMinutes}
            estimatedFinish={estimatedFinish}
          />
        </div>

        <div style={{ animationDelay: '120ms' }} className="animate-fade-up">
          <ShiftLoggerCard
            defaultShift={config.shift}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onAddLog={handleAddLog}
            onPreviewMinutesChange={setPreviewAddMinutes}
          />
        </div>
      </div>

      {/* Bottom Row: Current Date Calendar + Paginated Shift History (10/page) */}
      <div className="mt-6 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div
          style={{ animationDelay: '180ms' }}
          className="animate-fade-up lg:col-span-4"
        >
          <CurrentDateCalendar
            logs={logs}
            workingDays={config.workingDays}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        </div>

        <div
          style={{ animationDelay: '240ms' }}
          className="animate-fade-up lg:col-span-8"
        >
          <LogHistoryList
            logs={logs}
            onUpdateLog={handleUpdateLog}
            onDeleteLog={handleDeleteLog}
            onBulkDeleteLogs={handleBulkDeleteLogs}
          />
        </div>
      </div>
    </main>
  );
}