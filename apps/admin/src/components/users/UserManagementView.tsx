import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  UserX,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import type { AdminUser, AdminUserRecord } from '../../types/admin.js';
import { adminUserService } from '../../services/adminUserService.js';
import { CreateModeratorDialog } from './CreateModeratorDialog.js';
import { RevokeModeratorDialog } from './RevokeModeratorDialog.js';
import { ResetPasswordDialog } from './ResetPasswordDialog.js';

interface UserManagementViewProps {
  currentUser: AdminUser;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({ currentUser }) => {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Subdialog states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedUserForAction, setSelectedUserForAction] = useState<AdminUserRecord | null>(null);
  const [actionType, setActionType] = useState<'REVOKE' | 'RESET' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminUserService.listUsers();
      setUsers(res.users);
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to load administrator accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser.role === 'SUPERADMIN') {
      fetchUsers();
    }
  }, [currentUser]);

  // Strict role gate in UI
  if (currentUser.role !== 'SUPERADMIN') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center max-w-lg mx-auto my-12 space-y-3">
        <ShieldAlert className="w-8 h-8 text-red-600 mx-auto" />
        <h3 className="text-base font-bold text-red-900">Access Denied</h3>
        <p className="text-xs text-red-700 leading-relaxed">
          Administrator management and governance controls are restricted to SUPERADMIN accounts
          only.
        </p>
      </div>
    );
  }

  const handleCreateModerator = async (payload: {
    username: string;
    password: string;
    reason?: string;
  }) => {
    setSubmitting(true);
    try {
      const res = await adminUserService.createModerator(payload);
      setSuccessNotice(`Moderator account "${res.user.username}" created successfully.`);
      setCreateModalOpen(false);
      await fetchUsers();
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeModerator = async (reason: string) => {
    if (!selectedUserForAction) return;
    setSubmitting(true);
    try {
      await adminUserService.revokeModerator(selectedUserForAction.id, reason);
      setSuccessNotice(
        `Moderator "${selectedUserForAction.username}" deactivated and active sessions revoked.`,
      );
      setActionType(null);
      setSelectedUserForAction(null);
      await fetchUsers();
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (payload: { new_password: string; reason?: string }) => {
    if (!selectedUserForAction) return;
    setSubmitting(true);
    try {
      await adminUserService.resetModeratorPassword(selectedUserForAction.id, payload);
      setSuccessNotice(
        `Password reset for "${selectedUserForAction.username}". Existing sessions have been invalidated.`,
      );
      setActionType(null);
      setSelectedUserForAction(null);
      await fetchUsers();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--color-bg-surface)] p-5 sm:px-6 rounded-xl border border-[var(--color-border-subtle)]">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--color-text-heading)]">
            Administrator Governance
          </h2>
          <p className="text-xs sm:text-[13px] text-[var(--color-text-secondary)] mt-0.5">
            Provision moderators, rotate credentials, and manage administrative session lifecycles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center px-3 text-xs text-[var(--color-text-heading)] bg-[var(--color-bg-subtle)] hover:bg-[var(--color-bg-canvas)] rounded-lg transition-colors cursor-pointer border border-[var(--color-border-subtle)]"
            title="Refresh user list"
            aria-label="Refresh user list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Provision Moderator</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successNotice && (
        <div
          role="status"
          className="bg-emerald-50/70 border border-emerald-200 border-l-[3px] border-l-emerald-700 text-emerald-950 rounded-xl px-4 py-3 text-xs font-medium flex items-center justify-between"
        >
          <span>{successNotice}</span>
          <button
            type="button"
            onClick={() => setSuccessNotice(null)}
            className="min-h-[44px] px-2 text-emerald-800 hover:text-emerald-950 font-semibold ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="bg-red-50/70 border border-red-200 border-l-[3px] border-l-red-600 text-red-900 rounded-xl px-4 py-3.5 text-xs font-medium flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Directory Table */}
      <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-subtle)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[var(--color-text-primary)]">
            <thead className="bg-[var(--color-bg-subtle)] border-b border-[var(--color-border-subtle)] text-xs font-semibold text-[var(--color-text-secondary)]">
              <tr>
                <th className="py-3.5 px-5">Account</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Created</th>
                <th className="py-3.5 px-4">Last Activity</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)]">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[var(--color-text-secondary)]">
                    Loading administrator directory...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[var(--color-text-secondary)]">
                    No administrator accounts found.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isBootstrapSuperadmin = user.username === 'ALERTadmin';
                  const isCurrentLoggedUser = user.id === currentUser.id;

                  return (
                    <tr key={user.id} className="hover:bg-[var(--color-bg-subtle)] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] flex items-center justify-center shrink-0">
                            {user.role === 'SUPERADMIN' ? (
                              <ShieldCheck className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
                            ) : (
                              <Users className="w-4 h-4 text-blue-700" aria-hidden="true" />
                            )}
                          </div>
                          <div>
                            <span className="font-mono font-semibold text-sm text-[var(--color-text-heading)] block">
                              {user.username}
                            </span>
                            <span className="font-mono text-[11px] text-[var(--color-text-secondary)]">
                              {user.id.slice(0, 8)}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center text-[11px] font-semibold font-mono px-2 py-0.5 rounded-md border ${
                            user.role === 'SUPERADMIN'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-blue-50 text-blue-800 border-blue-200'
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                            user.is_active
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-gray-100 text-gray-700 border-gray-200'
                          }`}
                        >
                          {user.is_active ? 'Active' : 'Revoked'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-[var(--color-text-secondary)] font-mono text-xs">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 px-4 text-[var(--color-text-secondary)] font-mono text-xs">
                        {user.last_login_at
                          ? new Date(user.last_login_at).toLocaleString()
                          : 'Never'}
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        {isBootstrapSuperadmin ? (
                          <span
                            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-accent)] bg-[var(--color-bg-accent-subtle)] px-2.5 py-1 rounded-md border border-[var(--color-accent)]/20"
                            title="Protected bootstrap administrator identity. Managed via CLI only."
                          >
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            <span>Protected Identity</span>
                          </span>
                        ) : isCurrentLoggedUser ? (
                          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                            Current Session
                          </span>
                        ) : user.is_active ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUserForAction(user);
                                setActionType('RESET');
                              }}
                              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 hover:bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 transition-colors cursor-pointer"
                              title="Reset password and invalidate active sessions"
                            >
                              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Reset Password</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUserForAction(user);
                                setActionType('REVOKE');
                              }}
                              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-red-800 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 transition-colors cursor-pointer"
                              title="Deactivate account and revoke active sessions"
                            >
                              <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Revoke</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                            Deactivated
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subdialogs */}
      <CreateModeratorDialog
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onConfirm={handleCreateModerator}
        loading={submitting}
      />

      <RevokeModeratorDialog
        isOpen={actionType === 'REVOKE'}
        onClose={() => {
          setActionType(null);
          setSelectedUserForAction(null);
        }}
        user={selectedUserForAction}
        onConfirm={handleRevokeModerator}
        loading={submitting}
      />

      <ResetPasswordDialog
        isOpen={actionType === 'RESET'}
        onClose={() => {
          setActionType(null);
          setSelectedUserForAction(null);
        }}
        user={selectedUserForAction}
        onConfirm={handleResetPassword}
        loading={submitting}
      />
    </div>
  );
};
