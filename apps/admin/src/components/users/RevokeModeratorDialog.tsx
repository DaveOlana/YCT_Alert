import React, { useState } from 'react';
import { UserX, AlertTriangle } from 'lucide-react';
import type { AdminUserRecord } from '../../types/admin.js';
import { AdminDialogShell } from '../common/AdminDialogShell.js';

interface RevokeModeratorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  user: AdminUserRecord | null;
  onConfirm: (reason: string) => Promise<void>;
  loading: boolean;
}

export const RevokeModeratorDialog: React.FC<RevokeModeratorDialogProps> = ({
  isOpen,
  onClose,
  user,
  onConfirm,
  loading,
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const trimmedReason = reason.trim();
  const isReasonValid = trimmedReason.length >= 3;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isReasonValid) {
      setError('Administrative revocation reason is required (minimum 3 characters).');
      return;
    }

    try {
      await onConfirm(trimmedReason);
      setReason('');
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to revoke moderator account.');
    }
  };

  const handleClose = () => {
    setReason('');
    setError(null);
    onClose();
  };

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={handleClose}
      title="Revoke Moderator Access"
      subtitle={`Account: ${user.username}`}
      icon={<UserX className="w-4 h-4 text-red-700" aria-hidden="true" />}
      disableClose={loading}
    >
      <div className="bg-red-50/70 border border-red-200 border-l-[3px] border-l-red-600 text-red-950 rounded-lg p-3.5 text-xs space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-red-900">
          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
          <span>Immediate Session Invalidation</span>
        </div>
        <p className="leading-relaxed">
          Deactivating <strong>{user.username}</strong> immediately revokes all active sessions and
          blocks further sign-in attempts.
        </p>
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
              htmlFor="revoke-mod-reason"
              className="text-xs font-semibold text-[var(--color-text-heading)]"
            >
              Reason for Revocation <span className="text-red-600">*</span>
            </label>
            <span className="text-xs text-[var(--color-text-secondary)] font-mono">min 3 chars</span>
          </div>
          <input
            id="revoke-mod-reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-red-600"
            placeholder="e.g. End of student executive tenure / shift reassignment"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="min-h-[44px] px-4 py-2 text-xs font-medium text-[var(--color-text-heading)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-canvas)] border border-[var(--color-border-strong)] rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !isReasonValid}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UserX className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{loading ? 'Revoking Access...' : 'Deactivate & Revoke'}</span>
          </button>
        </div>
      </form>
    </AdminDialogShell>
  );
};
