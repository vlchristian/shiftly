'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { TimeLogEntry } from '@/types/ojt';
import { formatMinutesAsTimer } from '@/utils/time';

interface ConfirmDeleteModalProps {
  singleEntry?: TimeLogEntry | null;
  bulkCount?: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteModal({
  singleEntry,
  bulkCount = 0,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const isBulk = bulkCount > 0;
  const isOpen = Boolean(singleEntry || isBulk);

  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancelRef.current();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const formattedDate = singleEntry
    ? new Date(`${singleEntry.date}T00:00:00`).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="animate-step-in w-full max-w-sm rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl sm:p-7"
      >
        {/* Red Warning Badge */}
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
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </div>

        <h3
          id="delete-modal-title"
          className="text-lg font-extrabold text-zinc-950"
        >
          {isBulk
            ? `Delete ${bulkCount} ${bulkCount === 1 ? 'record' : 'records'}?`
            : 'Delete this shift record?'}
        </h3>

        <p className="mt-1.5 text-xs font-medium leading-relaxed text-zinc-500">
          {isBulk ? (
            <>
              Are you sure you want to delete{' '}
              <span className="font-bold text-zinc-800">
                {bulkCount} selected shift {bulkCount === 1 ? 'entry' : 'entries'}
              </span>
              ? Your remaining OJT hours will automatically adjust.
            </>
          ) : (
            singleEntry && (
              <>
                Are you sure you want to delete your shift on{' '}
                <span className="font-bold text-zinc-800">{formattedDate}</span>{' '}
                <span className="font-bold text-orange-600">
                  (+{formatMinutesAsTimer(singleEntry.minutesRendered)})
                </span>
                ? This cannot be undone.
              </>
            )
          )}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950 active:scale-95"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm shadow-red-600/20 transition hover:bg-red-700 active:scale-95"
          >
            {isBulk ? `Delete (${bulkCount})` : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}