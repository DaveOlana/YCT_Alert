import React, { useState } from 'react';
import { XCircle } from 'lucide-react';
import { AdminDialogShell } from '../../common/AdminDialogShell.js';

interface RejectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (rejectionReason: string) => Promise<void>;
  loading: boolean;
}

export const RejectDialog: React.FC<RejectDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
}) => {
  const [rejectionReason, setRejectionReason] = useState('');
  const isValid = rejectionReason.trim().length >= 3;

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={onClose}
      title="Reject Incident Report"
      icon={<XCircle className="w-4 h-4 text-red-700" aria-hidden="true" />}
      disableClose={loading}
    >
      <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
        Rejecting closes this report without publishing it. The reason is saved in the internal
        audit log and is not shown on public receipts.
      </p>

      <div>
        <label
          htmlFor="reject-reason"
          className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
        >
          Rejection Explanation <span className="text-red-600">*</span>
        </label>
        <textarea
          id="reject-reason"
          rows={3}
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          className="w-full bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg p-3 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-red-600"
          placeholder="e.g. False report or controlled maintenance with no campus danger."
        />
        <span className="text-xs text-[var(--color-text-secondary)] font-mono mt-1 block">
          {rejectionReason.trim().length} chars (minimum 3)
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
          onClick={() => onConfirm(rejectionReason.trim())}
          disabled={loading || !isValid}
          className="min-h-[44px] px-4 py-2 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Rejecting...' : 'Reject Incident'}
        </button>
      </div>
    </AdminDialogShell>
  );
};
