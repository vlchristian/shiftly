'use client';

import { useState, useEffect } from 'react';
import { TimeLogEntry } from '@/types/ojt';
import { formatMinutesAsDecimal, formatMinutesAsTimer } from '@/utils/time';
import EditShiftModal from '@/components/dashboard/EditShiftModal';

interface LogHistoryListProps {
  logs: TimeLogEntry[];
  onUpdateLog: (updated: TimeLogEntry) => void;
  onDeleteLog: (id: string) => void;
}

const ITEMS_PER_PAGE = 10;

export default function LogHistoryList({
  logs,
  onUpdateLog,
  onDeleteLog,
}: LogHistoryListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [editingEntry, setEditingEntry] = useState<TimeLogEntry | null>(null);

  const totalPages = Math.max(1, Math.ceil(logs.length / ITEMS_PER_PAGE));

  // Keep currentPage valid when entries are deleted or imported
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  if (logs.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-[2rem] border border-dashed border-zinc-300 bg-white/70 p-8 text-center">
        <p className="text-sm font-bold text-zinc-500">No shifts logged yet</p>
        <p className="mt-1 text-xs text-zinc-400">
          Tap <span className="font-bold text-orange-500">Log Shift</span> above
          or import a CSV backup to populate your logbook.
        </p>
      </div>
    );
  }

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedLogs = logs.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const showingFrom = startIndex + 1;
  const showingTo = Math.min(startIndex + ITEMS_PER_PAGE, logs.length);

  return (
    <section className="flex h-full flex-col justify-between rounded-[2rem] border border-zinc-200/90 bg-white p-6 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.06)] sm:p-7">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-zinc-400">
              History
            </p>
            <h3 className="text-lg font-extrabold text-zinc-950">
              Logged Shifts
            </h3>
          </div>
          <span className="rounded-full bg-zinc-100 px-3.5 py-1 text-xs font-bold tabular-nums text-zinc-700">
            {logs.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {paginatedLogs.map((entry) => {
            const formattedDate = new Date(
              `${entry.date}T00:00:00`
            ).toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3 transition hover:border-zinc-300 hover:bg-white"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-zinc-950">
                      {formattedDate}
                    </span>
                    <span className="rounded-md bg-orange-500/10 px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-orange-600">
                      +{formatMinutesAsTimer(entry.minutesRendered)}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-medium tabular-nums text-zinc-500">
                    {entry.morningEnabled && (
                      <span>
                        AM: {entry.morningStart}–{entry.morningEnd}
                      </span>
                    )}
                    {entry.afternoonEnabled && (
                      <span>
                        PM: {entry.afternoonStart}–{entry.afternoonEnd}
                      </span>
                    )}
                  </div>

                  {entry.notes && (
                    <p className="mt-1 truncate text-xs font-medium text-zinc-600">
                      {entry.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <span className="mr-1 text-xs font-bold tabular-nums text-zinc-400">
                    {formatMinutesAsDecimal(entry.minutesRendered)}h
                  </span>

                  {/* Edit Button */}
                  <button
                    type="button"
                    onClick={() => setEditingEntry(entry)}
                    aria-label="Edit log"
                    title="Edit shift"
                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-950"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => onDeleteLog(entry.id)}
                    aria-label="Delete log"
                    title="Delete shift"
                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-950"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Footer (10 per page) */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 text-xs">
        <span className="font-semibold tabular-nums text-zinc-400">
          Showing <span className="text-zinc-700">{showingFrom}</span>–
          <span className="text-zinc-700">{showingTo}</span> of{' '}
          <span className="text-zinc-700">{logs.length}</span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 font-bold text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Prev
          </button>

          <span className="rounded-full bg-zinc-950 px-3 py-1.5 font-extrabold tabular-nums text-white">
            {currentPage} / {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 font-bold text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {editingEntry && (
        <EditShiftModal
          entry={editingEntry}
          onClose={() => setEditingEntry(null)}
          onSave={(updated) => {
            onUpdateLog(updated);
            setEditingEntry(null);
          }}
        />
      )}
    </section>
  );
}