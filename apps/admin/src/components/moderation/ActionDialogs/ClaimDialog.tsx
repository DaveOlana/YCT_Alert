import React, { useState } from 'react';
import { UserCheck } from 'lucide-react';
import { AdminDialogShell } from '../../common/AdminDialogShell.js';

interface ClaimDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void>;
  loading: boolean;
}

export const ClaimDialog: React.FC<ClaimDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
}) => {
  const [reason, setReason] = useState('Initiating safety assessment and verification');

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Incident to Me"
      icon={<UserCheck className="w-4 h-4 text-amber-700" aria-hidden="true" />}
      disableClose={loading}
    >
      <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
        Assigning this incident to yourself marks it as{' '}
        <strong className="text-amber-800 font-semibold">Under Review</strong> so other moderators
        know you are handling it.
      </p>

      <div>
        <label
          htmlFor="claim-reason"
          className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
        >
          Reason (Optional)
        </label>
        <input
          id="claim-reason"
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
          placeholder="e.g. Assessing fire report near Science Complex"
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
          onClick={() => onConfirm(reason.trim() || undefined)}
          disabled={loading}
          className="min-h-[44px] px-4 py-2 text-xs font-medium text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Assigning...' : 'Assign to Me'}
        </button>
      </div>
    </AdminDialogShell>
  );
};
