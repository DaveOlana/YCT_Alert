import React, { useState } from 'react';
import { UserPlus, AlertTriangle, ShieldCheck } from 'lucide-react';
import { AdminDialogShell } from '../common/AdminDialogShell.js';

interface CreateModeratorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: { username: string; password: string; reason?: string }) => Promise<void>;
  loading: boolean;
}

export const CreateModeratorDialog: React.FC<CreateModeratorDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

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

    const trimmedUser = username.trim();
    if (trimmedUser.length < 3 || trimmedUser.length > 32) {
      setError('Username must be between 3 and 32 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUser)) {
      setError('Username can only contain alphanumeric characters and underscores.');
      return;
    }

    const pwdError = validatePassword(password);
    if (pwdError) {
      setError(pwdError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Password and confirmation do not match.');
      return;
    }

    try {
      await onConfirm({
        username: trimmedUser,
        password,
        reason: reason.trim() || undefined,
      });
      setPassword('');
      setConfirmPassword('');
      setUsername('');
      setReason('');
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to create moderator account.');
    }
  };

  const handleClose = () => {
    setPassword('');
    setConfirmPassword('');
    setUsername('');
    setReason('');
    setError(null);
    onClose();
  };

  return (
    <AdminDialogShell
      isOpen={isOpen}
      onClose={handleClose}
      title="Provision Moderator"
      subtitle="Authorized campus safety operations role"
      icon={<UserPlus className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />}
      disableClose={loading}
    >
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
            htmlFor="create-mod-username"
            className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
          >
            Username <span className="text-red-600">*</span>
          </label>
          <input
            id="create-mod-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="e.g. mod_student_lead"
            autoComplete="off"
          />
        </div>

        <div>
          <label
            htmlFor="create-mod-password"
            className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
          >
            Password <span className="text-red-600">*</span>
          </label>
          <input
            id="create-mod-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="Min 12 chars (upper, lower, digit, symbol)"
            autoComplete="new-password"
          />
        </div>

        <div>
          <label
            htmlFor="create-mod-confirm"
            className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
          >
            Confirm Password <span className="text-red-600">*</span>
          </label>
          <input
            id="create-mod-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="Re-enter password"
            autoComplete="new-password"
          />
        </div>

        <div>
          <label
            htmlFor="create-mod-reason"
            className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
          >
            Administrative Reason (Optional)
          </label>
          <input
            id="create-mod-reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={loading}
            className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3.5 py-2 text-sm text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)]"
            placeholder="e.g. Authorized student affairs shift lead"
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
            disabled={loading || !username.trim() || !password || !confirmPassword}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{loading ? 'Creating Account...' : 'Create Moderator'}</span>
          </button>
        </div>
      </form>
    </AdminDialogShell>
  );
};
