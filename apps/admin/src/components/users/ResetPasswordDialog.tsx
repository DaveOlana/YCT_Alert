import React, { useState } from 'react';
import { KeyRound, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { AdminUserRecord } from '../../types/admin.js';
import { AdminDialogShell } from '../common/AdminDialogShell.js';

interface ResetPasswordDialogProps {
  isOpen: boolean;
  onClose: () => void;
  user: AdminUserRecord | null;
  onConfirm: (payload: { new_password: string; reason?: string }) => Promise<void>;
  loading: boolean;
}

export const ResetPasswordDialog: React.FC<ResetPasswordDialogProps> = ({
  isOpen,
  onClose,
  user,
  onConfirm,
  loading,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 12) return 'Password must be at least 12 characters.';
    if (!/[A-Z]/.test(pwd)) return 'Password must include at least one uppercase letter.';
    if (!/[a-z]/.test(pwd)) return 'Password must include at least one lowercase letter.';
    if (!/[0-9]/.test(pwd)) return 'Password must include at least one number.';
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd)) {
      return 'Password must include at least one special character.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const pwdError = validatePassword(newPassword);
    if (pwdError) {
      setError(pwdError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    try {
      await onConfirm({
        new_password: newPassword,
        reason: reason.trim() || undefined,
      });
      setNewPassword('');
      setConfirmPassword('');
      setReason('');
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to reset moderator password.');
    }
  };

  const handleClose = () => {
    setNewPassword('');
    setConfirmPassword('');
    setReason('');
    setError(null);
    onClose();
  };

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={handleClose}
      title="Reset Moderator Credentials"
      subtitle={`Account: ${user.username}`}
      icon={<KeyRound className="w-4 h-4 text-amber-700" aria-hidden="true" />}
      disableClose={loading}
    >
      <div className="bg-amber-50/70 border border-amber-200 border-l-[3px] border-l-amber-600 text-amber-950 rounded-lg p-3.5 text-xs flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          Resetting credentials immediately revokes all existing sessions for{' '}
          <strong>{user.username}</strong>.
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

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="reset-pwd-new"
            className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
          >
            New Password <span className="text-red-600">*</span>
          </label>
          <input
            id="reset-pwd-new"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="Min 12 chars (upper, lower, digit, symbol)"
            autoComplete="new-password"
          />
        </div>

        <div>
          <label
            htmlFor="reset-pwd-confirm"
            className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
          >
            Confirm New Password <span className="text-red-600">*</span>
          </label>
          <input
            id="reset-pwd-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="Re-enter new password"
            autoComplete="new-password"
          />
        </div>

        <div>
          <label
            htmlFor="reset-pwd-reason"
            className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
          >
            Administrative Reason (Optional)
          </label>
          <input
            id="reset-pwd-reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="e.g. Scheduled credential rotation"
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
            disabled={loading || !newPassword || !confirmPassword}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-amber-700 hover:bg-amber-800 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{loading ? 'Updating Credentials...' : 'Reset Password'}</span>
          </button>
        </div>
      </form>
    </AdminDialogShell>
  );
};
