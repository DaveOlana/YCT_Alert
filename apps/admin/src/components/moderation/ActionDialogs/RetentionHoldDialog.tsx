import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AdminDialogShell } from '../../common/AdminDialogShell.js';

interface RetentionHoldDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (hold: boolean, reason: string) => Promise<void>;
  loading: boolean;
  currentHold: boolean;
}

export const RetentionHoldDialog: React.FC<RetentionHoldDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  currentHold,
}) => {
  const [hold, setHold] = useState(!currentHold);
  const [reason, setReason] = useState('');
  const isValid = reason.trim().length >= 5;

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={onClose}
      title={hold ? 'Apply Retention Hold' : 'Release Retention Hold'}
      icon={<ShieldCheck className="w-4 h-4 text-purple-700" aria-hidden="true" />}
      disableClose={loading}
    >
      <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
        {hold
          ? 'Applying a retention hold prevents this incident and its records from being automatically deleted after 30 days.'
          : 'Releasing this hold allows the incident to follow normal 30-day archival schedules.'}
      </p>

      <div>
        <span className="block text-xs font-semibold text-[var(--color-text-heading)] mb-2">
          Hold Status
        </span>
        <div className="flex flex-col sm:flex-row gap-3 text-xs">
          <label className="flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] cursor-pointer flex-1">
            <input
              type="radio"
              checked={hold === true}
              onChange={() => setHold(true)}
              className="text-purple-700 focus:ring-purple-700"
            />
            <span className="font-medium text-[var(--color-text-heading)]">Active Hold</span>
          </label>
          <label className="flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] cursor-pointer flex-1">
            <input
              type="radio"
              checked={hold === false}
              onChange={() => setHold(false)}
              className="text-purple-700 focus:ring-purple-700"
            />
            <span className="font-medium text-[var(--color-text-heading)]">Normal Lifecycle</span>
          </label>
        </div>
      </div>

      <div>
        <label
          htmlFor="hold-reason"
          className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
        >
          Administrative Hold Reason <span className="text-red-600">*</span>
        </label>
        <textarea
          id="hold-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg p-3 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-purple-700"
          placeholder="e.g. Investigation underway with Campus Security Chief."
        />
        <span className="text-xs text-[var(--color-text-secondary)] font-mono mt-1 block">
          {reason.trim().length} chars (minimum 5)
        </span>
      </div>

      <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="min-h-[44px] px-4 py-2 text-xs font-medium text-[var(--color-text-heading)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-canvas)] border border-[var(--color-border-strong)] rounded-lg cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onConfirm(hold, reason.trim())}
          disabled={loading || !isValid}
          className="min-h-[44px] px-4 py-2 text-xs font-medium text-white bg-purple-800 hover:bg-purple-900 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting...' : 'Save Retention Hold'}
        </button>
      </div>
    </AdminDialogShell>
  );
};
