import React, { useState } from 'react';
import { FileEdit, AlertTriangle, ShieldCheck } from 'lucide-react';
import { AdminDialogShell } from '../../common/AdminDialogShell.js';

interface ReviseSummaryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: { safe_summary: string; reason: string }) => Promise<void>;
  loading: boolean;
  currentSummary: string | null;
  currentVersion: number;
}

export const ReviseSummaryDialog: React.FC<ReviseSummaryDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  currentSummary,
  currentVersion,
}) => {
  const [safeSummary, setSafeSummary] = useState(currentSummary || '');
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const trimmedSummary = safeSummary.trim();
  const trimmedReason = reason.trim();
  const summaryLength = trimmedSummary.length;
  const isSummaryValid = summaryLength >= 10 && summaryLength <= 500;
  const isReasonValid = trimmedReason.length >= 3;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!isSummaryValid) {
      setValidationError('Safe public summary must be between 10 and 500 characters.');
      return;
    }
    if (!isReasonValid) {
      setValidationError('Administrative audit reason is required (minimum 3 characters).');
      return;
    }

    try {
      await onConfirm({
        safe_summary: trimmedSummary,
        reason: trimmedReason,
      });
    } catch (err: unknown) {
      const errObj = err as Error & { code?: string };
      const msg = errObj.message || 'Failed to revise summary.';
      if (
        errObj.code === 'PROHIBITED_PII_DETECTED' ||
        msg.includes('PROHIBITED_PII_DETECTED') ||
        msg.includes('personal contact information') ||
        msg.includes('matriculation number') ||
        msg.includes('phone number detected') ||
        msg.includes('email address detected')
      ) {
        setValidationError(
          'Prohibited personal information detected. The advisory cannot contain phone numbers, emails, or student matriculation numbers.',
        );
      } else if (errObj.code === 'VERSION_CONFLICT' || msg.includes('VERSION_CONFLICT')) {
        setValidationError(
          'Version Conflict: Another administrator has updated this incident. Please close this dialog and inspect the latest details before retrying.',
        );
      } else {
        setValidationError(msg);
      }
    }
  };

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Public Safety Notice"
      subtitle={`Active Incident · Base Version v${currentVersion}`}
      icon={<FileEdit className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />}
      maxWidthClass="max-w-lg"
      disableClose={loading}
    >
      <div className="bg-amber-50/70 border border-amber-200 border-l-[3px] border-l-amber-600 text-amber-950 rounded-lg p-3.5 text-xs flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          Revising this summary immediately updates the live <strong>Public Safety Feed</strong>. Do
          not include personal contact info, matriculation numbers, or unverified claims.
        </p>
      </div>

      {validationError && (
        <div
          role="alert"
          className="bg-red-50/70 border border-red-200 border-l-[3px] border-l-red-600 text-red-900 rounded-lg p-3 text-xs flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-medium">{validationError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label
              htmlFor="revise-summary"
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
            id="revise-summary"
            rows={3}
            value={safeSummary}
            onChange={(e) => setSafeSummary(e.target.value)}
            disabled={loading}
            className="w-full bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg p-3 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)] leading-relaxed"
            placeholder="e.g. Electrical maintenance underway at Engineering Block. Area isolated safely."
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label
              htmlFor="revise-reason"
              className="text-xs font-semibold text-[var(--color-text-heading)]"
            >
              Administrative Reason (Audit Trail) <span className="text-red-600">*</span>
            </label>
            <span className="text-xs text-[var(--color-text-secondary)] font-mono">min 3 chars</span>
          </div>
          <input
            id="revise-reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="e.g. Updated evacuation guidance following security briefing"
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
            type="submit"
            disabled={loading || !isSummaryValid || !isReasonValid}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{loading ? 'Publishing Revision...' : 'Publish Revision'}</span>
          </button>
        </div>
      </form>
    </AdminDialogShell>
  );
};
