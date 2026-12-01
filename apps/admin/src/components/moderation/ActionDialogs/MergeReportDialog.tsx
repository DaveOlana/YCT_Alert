import React, { useState, useEffect } from 'react';
import { GitMerge, AlertTriangle, Search, Check } from 'lucide-react';
import type {
  IncidentLinkedReport,
  IncidentSummary,
  IncidentStatus,
} from '../../../types/admin.js';
import { adminIncidentService } from '../../../services/adminIncidentService.js';
import { AdminDialogShell } from '../../common/AdminDialogShell.js';

interface MergeReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  report: IncidentLinkedReport | null;
  currentIncidentId: string;
  currentIncidentPublicId: string;
  currentIncidentStatus: IncidentStatus;
  currentIncidentVersion: number;
  totalReportsOnIncident: number;
  onConfirm: (payload: {
    targetIncidentId: string;
    targetVersion: number;
    reason: string;
  }) => Promise<void>;
  loading: boolean;
}

export const MergeReportDialog: React.FC<MergeReportDialogProps> = ({
  isOpen,
  onClose,
  report,
  currentIncidentId,
  currentIncidentPublicId,
  currentIncidentStatus,
  currentIncidentVersion,
  totalReportsOnIncident,
  onConfirm,
  loading,
}) => {
  const [candidates, setCandidates] = useState<IncidentSummary[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<IncidentSummary | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const fetchCandidates = async () => {
      setLoadingCandidates(true);
      setError(null);
      try {
        const queueRes = await adminIncidentService.getQueue({
          status: currentIncidentStatus,
          limit: 50,
        });

        const eligible = queueRes.items.filter(
          (inc) =>
            inc.id !== currentIncidentId && inc.status !== 'RESOLVED' && inc.status !== 'REJECTED',
        );
        setCandidates(eligible);
      } catch (err: unknown) {
        setError((err as Error).message || 'Failed to load eligible destination incidents.');
      } finally {
        setLoadingCandidates(false);
      }
    };

    fetchCandidates();
  }, [isOpen, currentIncidentId, currentIncidentStatus]);

  if (!report) return null;

  const trimmedReason = reason.trim();
  const isReasonValid = trimmedReason.length >= 3;
  const isLastReport = totalReportsOnIncident <= 1;

  const filteredCandidates = candidates.filter((inc) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      inc.public_id.toLowerCase().includes(q) ||
      inc.category_code.toLowerCase().includes(q) ||
      (inc.safe_public_summary && inc.safe_public_summary.toLowerCase().includes(q))
    );
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedTarget) {
      setError('Please select a destination incident to merge this report into.');
      return;
    }
    if (!isReasonValid) {
      setError('Administrative reason is required (minimum 3 characters).');
      return;
    }

    try {
      const targetDetail = await adminIncidentService.getIncidentDetails(selectedTarget.id);
      await onConfirm({
        targetIncidentId: selectedTarget.id,
        targetVersion: targetDetail.incident.row_version,
        reason: trimmedReason,
      });
    } catch (err: unknown) {
      const msg = (err as Error).message || 'Failed to merge report.';
      if (msg.includes('VERSION_CONFLICT')) {
        setError(
          'Version Conflict: One of the incidents was updated by another administrator. Please refresh and review before retrying.',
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
      title="Move Report to Incident"
      subtitle={`Source ${currentIncidentPublicId} (${currentIncidentStatus}) · v${currentIncidentVersion}`}
      icon={<GitMerge className="w-4 h-4 text-blue-700" aria-hidden="true" />}
      maxWidthClass="max-w-lg"
      disableClose={loading}
    >
      <div className="bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg p-3.5 space-y-1.5 text-xs">
        <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
          <span className="font-mono font-semibold text-[var(--color-text-heading)]">
            Receipt: {report.receipt_id.slice(0, 8)}
          </span>
          <span className="font-mono">{report.category_code}</span>
        </div>
        <p className="text-[var(--color-text-primary)] bg-[var(--color-bg-surface)] p-2.5 rounded-md border border-[var(--color-border-subtle)] line-clamp-2">
          &ldquo;{report.description}&rdquo;
        </p>
      </div>

      {isLastReport && (
        <div className="bg-amber-50/70 border border-amber-200 border-l-[3px] border-l-amber-600 text-amber-950 rounded-lg p-3.5 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>Source Incident Transition Notice</span>
          </div>
          <p>
            This is the only report on {currentIncidentPublicId}. Moving it transitions the source
            incident to <strong>REJECTED</strong>.
          </p>
        </div>
      )}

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
        <div className="space-y-2">
          <label
            htmlFor="merge-search"
            className="block text-xs font-semibold text-[var(--color-text-heading)]"
          >
            Destination Incident ({currentIncidentStatus}) <span className="text-red-600">*</span>
          </label>

          <div className="relative">
            <Search
              className="w-4 h-4 text-[var(--color-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="merge-search"
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter destination incidents by ID or category..."
              className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg pl-9 pr-3 py-2 text-xs text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            />
          </div>

          <div className="max-h-44 overflow-y-auto border border-[var(--color-border-subtle)] rounded-lg divide-y divide-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
            {loadingCandidates ? (
              <div className="p-4 text-center text-xs text-[var(--color-text-secondary)]">
                Loading eligible incidents...
              </div>
            ) : filteredCandidates.length === 0 ? (
              <div className="p-4 text-center text-xs text-[var(--color-text-secondary)]">
                No eligible {currentIncidentStatus} incidents found.
              </div>
            ) : (
              filteredCandidates.map((cand) => {
                const isSelected = selectedTarget?.id === cand.id;
                return (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => setSelectedTarget(cand)}
                    className={`w-full min-h-[44px] text-left p-3 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--color-bg-accent-subtle)] border-l-[3px] border-l-[var(--color-accent)]'
                        : 'hover:bg-[var(--color-bg-subtle)]'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[var(--color-text-heading)]">
                          {cand.public_id}
                        </span>
                        <span className="text-[11px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] text-[var(--color-text-heading)] px-1.5 py-0.5 rounded-md font-mono">
                          {cand.category_code}
                        </span>
                        <span className="text-[11px] text-[var(--color-text-secondary)]">
                          {cand.report_count} report(s)
                        </span>
                      </div>
                      {cand.safe_public_summary && (
                        <p className="text-[11px] text-[var(--color-text-secondary)] line-clamp-1">
                          {cand.safe_public_summary}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[var(--color-accent)] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label
              htmlFor="merge-reason"
              className="text-xs font-semibold text-[var(--color-text-heading)]"
            >
              Administrative Reason (Audit Trail) <span className="text-red-600">*</span>
            </label>
            <span className="text-xs text-[var(--color-text-secondary)] font-mono">min 3 chars</span>
          </div>
          <input
            id="merge-reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="e.g. Corroborates active incident verified by patrol"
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
            disabled={loading || !selectedTarget || !isReasonValid}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <GitMerge className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{loading ? 'Merging Report...' : 'Confirm Move & Merge'}</span>
          </button>
        </div>
      </form>
    </AdminDialogShell>
  );
};
