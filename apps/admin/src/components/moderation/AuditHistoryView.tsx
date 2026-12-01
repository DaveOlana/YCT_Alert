import React from 'react';
import { History, ShieldAlert } from 'lucide-react';
import type { IncidentAuditLog } from '../../types/admin.js';

interface AuditHistoryViewProps {
  logs: IncidentAuditLog[];
}

function getActionBadge(action: string) {
  switch (action) {
    case 'CLAIM':
      return { label: 'Claimed Triage', bg: 'bg-amber-50 text-amber-900 border-amber-200' };
    case 'ACTIVATE':
      return {
        label: 'Activated & Broadcast',
        bg: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      };
    case 'RESOLVE':
      return { label: 'Resolved', bg: 'bg-blue-50 text-blue-900 border-blue-200' };
    case 'REJECT':
      return { label: 'Rejected', bg: 'bg-red-50 text-red-900 border-red-200' };
    case 'RETENTION_HOLD_APPLIED':
      return {
        label: 'Retention Hold Applied',
        bg: 'bg-purple-50 text-purple-900 border-purple-200',
      };
    case 'RETENTION_HOLD_RELEASED':
      return {
        label: 'Retention Hold Released',
        bg: 'bg-purple-50 text-purple-800 border-purple-200',
      };
    default:
      return { label: action, bg: 'bg-gray-50 text-gray-800 border-gray-200' };
  }
}

export const AuditHistoryView: React.FC<AuditHistoryViewProps> = ({ logs }) => {
  if (logs.length === 0) {
    return (
      <div className="text-center py-6 text-xs text-[var(--color-text-secondary)] bg-[var(--color-bg-subtle)] rounded-lg border border-dashed border-[var(--color-border-subtle)]">
        <History className="w-5 h-5 mx-auto mb-1 text-[var(--color-text-secondary)]" aria-hidden="true" />
        No moderation actions have been recorded yet for this incident.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-heading)]">
        <ShieldAlert className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
        <span>Audit Trail ({logs.length})</span>
      </div>

      <div className="relative pl-4 border-l border-[var(--color-border-strong)] space-y-3.5">
        {logs.map((log) => {
          const badge = getActionBadge(log.action);
          const time = new Date(log.created_at).toLocaleString();

          return (
            <div key={log.id} className="relative space-y-1.5">
              <div
                aria-hidden="true"
                className="absolute -left-[20.5px] top-1.5 w-2 h-2 rounded-full bg-[var(--color-accent)] ring-2 ring-[var(--color-bg-surface)]"
              />

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${badge.bg}`}
                >
                  {badge.label}
                </span>
                <span className="text-xs font-semibold text-[var(--color-text-heading)]">
                  {log.admin_username}
                </span>
                <span className="text-xs text-[var(--color-text-secondary)]">
                  ({log.previous_status} → {log.new_status})
                </span>
                <span className="text-[11px] text-[var(--color-text-secondary)] ml-auto font-mono">
                  {time}
                </span>
              </div>

              <div className="bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg px-3 py-2 text-xs text-[var(--color-text-primary)] leading-relaxed">
                <span className="font-medium text-[var(--color-text-heading)]">Reason: </span>
                {log.reason}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
