'use client';

import { useState, useEffect } from 'react';
import { TimeLogEntry } from '@/types/ojt';
import { formatMinutesAsDecimal, formatMinutesAsTimer } from '@/utils/time';
import EditShiftModal from '@/components/dashboard/EditShiftModal';
import ConfirmDeleteModal from '@/components/dashboard/ConfirmDeleteModal';

interface LogHistoryListProps {
  logs: TimeLogEntry[];
  onUpdateLog: (updated: TimeLogEntry) => void;
  onDeleteLog: (id: string) => void;
  onBulkDeleteLogs: (ids: string[]) => void;
}

const ITEMS_PER_PAGE = 10;

export default function LogHistoryList({
  logs,
  onUpdateLog,
  onDeleteLog,
  onBulkDeleteLogs,
}: LogHistoryListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [editingEntry, setEditingEntry] = useState<TimeLogEntry | null>(null);
  const [pendingDeleteEntry, setPendingDeleteEntry] =
    useState<TimeLogEntry | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(logs.length / ITEMS_PER_PAGE));

  // Keep currentPage valid when entries are deleted or imported
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Prune any selected IDs that no longer exist in logs
  useEffect(() => {
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev;
      const validIds = new Set(logs.map((l) => l.id));
      const next = new Set<string>();
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id);
      });
      return next.size === prev.size ? prev : next;
    });
  }, [logs]);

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

  const pageIds = paginatedLogs.map((item) => item.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const handleSelectAllLogs = () => {
    setSelectedIds(new Set(logs.map((l) => l.id)));
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleConfirmSingleDelete = () => {
    if (!pendingDeleteEntry) return;
    onDeleteLog(pendingDeleteEntry.id);
    setPendingDeleteEntry(null);
  };

  const handleConfirmBulkDelete = () => {
    if (selectedIds.size === 0) return;
    onBulkDeleteLogs(Array.from(selectedIds));
    setSelectedIds(new Set());
    setConfirmBulkOpen(false);
  };

  return (
    <section className="glass-card flex h-full flex-col justify-between rounded-[2rem] p-6 sm:p-7">
      <div>
        {/* Header & Selection Controls */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold tracking-widest text-zinc-400">
              History
            </p>
            <h3 className="text-lg font-extrabold text-zinc-950">
              Logged Shifts
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleSelectPage}
              className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-bold text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950"
            >
              {allPageSelected ? 'Unselect Page' : 'Select Page'}
            </button>

            <span className="rounded-full bg-zinc-100 px-3.5 py-1 text-xs font-bold tabular-nums text-zinc-700">
              {logs.length} total
            </span>
          </div>
        </div>

        {/* Active Bulk Selection Toolbar */}
        {selectedIds.size > 0 && (
          <div className="animate-step-in mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-zinc-950 px-4 py-2.5 text-xs text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] font-extrabold tabular-nums text-white">
                {selectedIds.size}
              </span>
              <span className="font-bold text-zinc-200">selected</span>

              {selectedIds.size < logs.length && (
                <button
                  type="button"
                  onClick={handleSelectAllLogs}
                  className="ml-1 font-bold text-orange-400 underline underline-offset-2 hover:text-orange-300"
                >
                  Select all {logs.length}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearSelection}
                className="rounded-full px-2.5 py-1 font-bold text-zinc-400 transition hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmBulkOpen(true)}
                className="rounded-full bg-red-600 px-3.5 py-1 font-extrabold text-white transition hover:bg-red-500 active:scale-95"
              >
                Delete Selected
              </button>
            </div>
          </div>
        )}

        {/* Shift Cards Grid */}
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {paginatedLogs.map((entry) => {
            const isSelected = selectedIds.has(entry.id);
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
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition ${
                  isSelected
                    ? 'border-orange-500/70 bg-orange-500/[0.04]'
                    : 'border-zinc-200/80 bg-zinc-50/70 hover:border-zinc-300 hover:bg-white'
                }`}
              >
                {/* Selection Checkbox */}
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  aria-label={`Select shift on ${formattedDate}`}
                  onClick={() => toggleSelectOne(entry.id)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    isSelected
                      ? 'border-orange-500 bg-orange-500 text-white'
                      : 'border-zinc-300 bg-white hover:border-orange-400'
                  }`}
                >
                  {isSelected && (
                    <svg
                      className="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>

                {/* Shift Info */}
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

                {/* Hours + Edit/Delete Actions */}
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

                  {/* Delete Button (Triggers Confirmation Prompt) */}
                  <button
                    type="button"
                    onClick={() => setPendingDeleteEntry(entry)}
                    aria-label="Delete log"
                    title="Delete shift"
                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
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

      {/* Single Record Delete Confirmation */}
      <ConfirmDeleteModal
        singleEntry={pendingDeleteEntry}
        onCancel={() => setPendingDeleteEntry(null)}
        onConfirm={handleConfirmSingleDelete}
      />

      {/* Bulk Delete Confirmation */}
      <ConfirmDeleteModal
        bulkCount={confirmBulkOpen ? selectedIds.size : 0}
        onCancel={() => setConfirmBulkOpen(false)}
        onConfirm={handleConfirmBulkDelete}
      />
    </section>
  );
}