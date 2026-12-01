import React, { useState } from 'react';
import { Scissors, AlertTriangle, Layers } from 'lucide-react';
import type { IncidentLinkedReport } from '../../../types/admin.js';
import { AdminDialogShell } from '../../common/AdminDialogShell.js';

interface UnlinkReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  report: IncidentLinkedReport | null;
  incidentPublicId: string;
  totalReportsOnIncident: number;
  currentVersion: number;
  onConfirm: (payload: { reportId: string; reason: string }) => Promise<void>;
  loading: boolean;
}

export const UnlinkReportDialog: React.FC<UnlinkReportDialogProps> = ({
  isOpen,
  onClose,
  report,
  incidentPublicId,
  totalReportsOnIncident,
  currentVersion,
  onConfirm,
  loading,
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!report) return null;

  const trimmedReason = reason.trim();
  const isReasonValid = trimmedReason.length >= 3;
  const isLastReport = totalReportsOnIncident <= 1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isReasonValid) {
      setError('Administrative reason is required (minimum 3 characters).');
      return;
    }

    try {
      await onConfirm({
        reportId: report.id,
        reason: trimmedReason,
      });
    } catch (err: unknown) {
      const msg = (err as Error).message || 'Failed to unlink report.';
      if (msg.includes('VERSION_CONFLICT')) {
        setError(
          'Version Conflict: The incident was updated by another administrator. Please close this dialog and inspect the latest details before retrying.',
        );
      } else {
        setError(msg);
      }
    }
  };

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={onClose}
      title="Separate Report from Incident"
      subtitle={`Source Incident ${incidentPublicId} · v${currentVersion}`}
      icon={<Scissors className="w-4 h-4 text-amber-700" aria-hidden="true" />}
      maxWidthClass="max-w-lg"
      disableClose={loading}
    >
      <div className="bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg p-3.5 space-y-1.5 text-xs">
        <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
          <span className="font-mono font-semibold text-[var(--color-text-heading)]">
            Receipt: {report.receipt_id.slice(0, 8)}
          </span>
          <span className="font-mono">
            {new Date(report.submitted_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
        <p className="text-[var(--color-text-primary)] bg-[var(--color-bg-surface)] p-2.5 rounded-md border border-[var(--color-border-subtle)] line-clamp-2">
          &ldquo;{report.description}&rdquo;
        </p>
      </div>

      <div className="bg-amber-50/70 border border-amber-200 border-l-[3px] border-l-amber-600 text-amber-950 rounded-lg p-3.5 text-xs space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
          <span>Report Separation Policy</span>
        </div>
        <p>
          Unlinking detaches this report into a separate <strong>PENDING</strong> incident while
          preserving original content and audit history.
        </p>
        {isLastReport && (
          <p className="text-red-800 font-semibold pt-1.5 border-t border-amber-200">
            Notice: This is the only report on {incidentPublicId}. Unlinking will mark this
            incident REJECTED.
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="bg-red-50/70 border border-red-200 border-l-[3px] border-l-red-600 text-red-900 rounded-lg p-3 text-xs flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label
              htmlFor="unlink-reason"
              className="text-xs font-semibold text-[var(--color-text-heading)]"
            >
              Administrative Reason (Audit Trail) <span className="text-red-600">*</span>
            </label>
            <span className="text-xs text-[var(--color-text-secondary)] font-mono">min 3 chars</span>
          </div>
          <input
            id="unlink-reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="e.g. Unrelated incident reported at separate building location"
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
            disabled={loading || !isReasonValid}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-amber-700 hover:bg-amber-800 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{loading ? 'Detaching Report...' : 'Unlink & Create Incident'}</span>
          </button>
        </div>
      </form>
    </AdminDialogShell>
  );
};
