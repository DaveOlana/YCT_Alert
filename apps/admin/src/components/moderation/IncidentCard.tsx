import React from 'react';
import { Flame, Activity, AlertTriangle, ShieldCheck, User, Clock, ArrowRight } from 'lucide-react';
import type { IncidentSummary } from '../../types/admin.js';

interface IncidentCardProps {
  incident: IncidentSummary;
  onInspect: (id: string) => void;
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-900 border-emerald-200';
    case 'PENDING':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'UNDER_REVIEW':
      return 'bg-indigo-50 text-indigo-900 border-indigo-200';
    case 'RESOLVED':
      return 'bg-blue-50 text-blue-900 border-blue-200';
    case 'REJECTED':
      return 'bg-red-50 text-red-900 border-red-200';
    default:
      return 'bg-gray-50 text-gray-800 border-gray-200';
  }
}

function getCategoryIcon(code: string) {
  switch (code) {
    case 'FIRE_OR_SMOKE':
      return <Flame className="w-4 h-4 text-red-700" aria-hidden="true" />;
    case 'MEDICAL_EMERGENCY':
      return <Activity className="w-4 h-4 text-blue-700" aria-hidden="true" />;
    case 'PHYSICAL_HAZARD':
    case 'SECURITY_INCIDENT':
    case 'OTHER_URGENT':
    default:
      return <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />;
  }
}

export const IncidentCard: React.FC<IncidentCardProps> = ({ incident, onInspect }) => {
  const badgeStyle = getStatusStyle(incident.status);
  const time = new Date(incident.last_reported_at).toLocaleString();

  return (
    <article className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-subtle)] hover:border-[var(--color-border-strong)] transition-colors divide-y divide-[var(--color-border-subtle)]">
      <div className="p-4 sm:px-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg flex items-center justify-center shrink-0">
              {getCategoryIcon(incident.category_code)}
            </div>
            <div>
              <span className="text-xs font-semibold text-[var(--color-text-heading)] font-mono tracking-wide block leading-tight">
                {incident.public_id}
              </span>
              <span className="text-xs text-[var(--color-text-secondary)]">
                {incident.category_code.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {incident.retention_hold && (
              <span className="text-[11px] bg-purple-50 text-purple-900 border border-purple-200 px-2 py-0.5 rounded-md font-medium inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-purple-700" aria-hidden="true" />
                Retention Hold
              </span>
            )}

            {incident.purged_at && (
              <span className="text-[11px] bg-gray-100 text-gray-800 border border-gray-200 px-2 py-0.5 rounded-md font-medium">
                Archived
              </span>
            )}

            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${badgeStyle}`}
            >
              {incident.status}
            </span>
          </div>
        </div>

        {incident.safe_public_summary ? (
          <div className="bg-[var(--color-bg-accent-subtle)] border border-[var(--color-accent)]/20 rounded-lg p-3 text-xs text-[var(--color-text-heading)] leading-relaxed">
            <span className="text-[11px] font-semibold text-[var(--color-accent)] block mb-0.5">
              Public Advisory
            </span>
            {incident.safe_public_summary}
          </div>
        ) : (
          <p className="text-xs text-[var(--color-text-secondary)]">
            {incident.status === 'PENDING'
              ? 'Waiting for safety team review.'
              : 'No public advisory was broadcast for this incident.'}
          </p>
        )}
      </div>

      <div className="px-4 sm:px-5 py-3 bg-[var(--color-bg-subtle)] rounded-b-xl flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-text-secondary)]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 font-mono">
            <Clock className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" aria-hidden="true" />
            {time}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[var(--color-text-heading)]">
            {incident.report_count} {incident.report_count === 1 ? 'Report' : 'Reports'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" aria-hidden="true" />
            {incident.assigned_admin_username ? (
              <span className="font-semibold text-[var(--color-text-heading)]">
                {incident.assigned_admin_username}
              </span>
            ) : (
              <span className="text-amber-800 font-medium">Unassigned</span>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onInspect(incident.id)}
          className="min-h-[44px] inline-flex items-center gap-1.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-on-accent)] px-4 py-2 rounded-lg font-medium text-xs transition-colors cursor-pointer"
        >
          <span>Inspect</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
