import React, { useState } from 'react';
import { Radio, AlertTriangle } from 'lucide-react';
import { AdminDialogShell } from '../../common/AdminDialogShell.js';

interface ActivateDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: { safe_summary: string; reason?: string }) => Promise<void>;
  loading: boolean;
  defaultSummary?: string | null;
}

export const ActivateDialog: React.FC<ActivateDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  defaultSummary,
}) => {
  const [safeSummary, setSafeSummary] = useState(defaultSummary || '');
  const [reason, setReason] = useState(
    'Verified incident reports and approved public safety broadcast.',
  );

  const summaryLength = safeSummary.trim().length;
  const isSummaryValid = summaryLength >= 10 && summaryLength <= 500;

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={onClose}
      title="Publish Public Safety Notice"
      icon={<Radio className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />}
      maxWidthClass="max-w-lg"
      disableClose={loading}
    >
      <div className="bg-amber-50/70 border border-amber-200 border-l-[3px] border-l-amber-600 text-amber-950 rounded-lg p-3.5 text-xs flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          This publishes the notice to the <strong>Public Campus Safety Feed</strong>. Ensure it
          contains no unverified claims or personally identifying details.
        </p>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label
            htmlFor="activate-summary"
            className="text-xs font-semibold text-[var(--color-text-heading)]"
          >
            Public Advisory Summary <span className="text-red-600">*</span>
          </label>
          <span
            className={`text-xs font-mono ${
              !isSummaryValid ? 'text-red-700 font-semibold' : 'text-[var(--color-text-secondary)]'
            }`}
          >
            {summaryLength}/500 (min 10)
          </span>
        </div>
        <textarea
          id="activate-summary"
          rows={3}
          value={safeSummary}
          onChange={(e) => setSafeSummary(e.target.value)}
          className="w-full bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg p-3 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)] leading-relaxed"
          placeholder="e.g. Dense smoke reported at Science Complex. Campus safety officers are on scene."
        />
      </div>

      <div>
        <label
          htmlFor="activate-reason"
          className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
        >
          Moderation Reason (Recorded in audit log)
        </label>
        <input
          id="activate-reason"
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
          placeholder="e.g. Verified with security patrol at Gate 2"
        />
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
          onClick={() =>
            onConfirm({
              safe_summary: safeSummary.trim(),
              reason: reason.trim() || undefined,
            })
          }
          disabled={loading || !isSummaryValid}
          className="min-h-[44px] px-4 py-2 text-xs font-medium text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Publishing...' : 'Approve & Publish'}
        </button>
      </div>
    </AdminDialogShell>
  );
};
