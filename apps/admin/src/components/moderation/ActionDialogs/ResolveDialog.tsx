import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminDialogShell } from '../../common/AdminDialogShell.js';

interface ResolveDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (resolutionReason: string) => Promise<void>;
  loading: boolean;
}

export const ResolveDialog: React.FC<ResolveDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
}) => {
  const [resolutionReason, setResolutionReason] = useState('');
  const isValid = resolutionReason.trim().length >= 3;

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={onClose}
      title="Resolve Incident"
      icon={<CheckCircle2 className="w-4 h-4 text-blue-700" aria-hidden="true" />}
      disableClose={loading}
    >
      <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
        Resolving removes the notice from the active campus safety feed and marks all linked
        reports as resolved.
      </p>

      <div>
        <label
          htmlFor="resolve-reason"
          className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
        >
          Resolution Reason <span className="text-red-600">*</span>
        </label>
        <textarea
          id="resolve-reason"
          rows={3}
          value={resolutionReason}
          onChange={(e) => setResolutionReason(e.target.value)}
          className="w-full bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg p-3 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
          placeholder="e.g. Area inspected and declared safe."
        />
        <span className="text-xs text-[var(--color-text-secondary)] font-mono mt-1 block">
          {resolutionReason.trim().length} chars (minimum 3)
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
          onClick={() => onConfirm(resolutionReason.trim())}
          disabled={loading || !isValid}
          className="min-h-[44px] px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Resolving...' : 'Confirm Resolution'}
        </button>
      </div>
    </AdminDialogShell>
  );
};
