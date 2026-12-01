import React, { useState } from 'react';
import {
  X,
  MapPin,
  FileText,
  Radio,
  CheckCircle2,
  XCircle,
  UserCheck,
  ShieldCheck,
  Clock,
  Layers,
  Sparkles,
  Compass,
  GitMerge,
  Scissors,
  FileEdit,
} from 'lucide-react';
import type { IncidentDetail, AdminUser, IncidentLinkedReport } from '../../types/admin.js';
import { AuditHistoryView } from './AuditHistoryView.js';
import { ClaimDialog } from './ActionDialogs/ClaimDialog.js';
import { ActivateDialog } from './ActionDialogs/ActivateDialog.js';
import { ResolveDialog } from './ActionDialogs/ResolveDialog.js';
import { RejectDialog } from './ActionDialogs/RejectDialog.js';
import { RetentionHoldDialog } from './ActionDialogs/RetentionHoldDialog.js';
import { ReviseSummaryDialog } from './ActionDialogs/ReviseSummaryDialog.js';
import { UnlinkReportDialog } from './ActionDialogs/UnlinkReportDialog.js';
import { MergeReportDialog } from './ActionDialogs/MergeReportDialog.js';
import { adminIncidentService } from '../../services/adminIncidentService.js';
import { formatCoordinates } from '../../utils/coordinates.js';

interface IncidentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  detail: IncidentDetail | null;
  currentUser: AdminUser;
  onUpdated: (updated: IncidentDetail) => void;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  isOpen,
  onClose,
  detail,
  currentUser,
  onUpdated,
}) => {
  const [activeDialog, setActiveDialog] = useState<
    | 'CLAIM'
    | 'ACTIVATE'
    | 'RESOLVE'
    | 'REJECT'
    | 'HOLD'
    | 'REVISE_SUMMARY'
    | 'UNLINK'
    | 'MERGE'
    | null
  >(null);
  const [selectedReportForAction, setSelectedReportForAction] =
    useState<IncidentLinkedReport | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccessNotice, setActionSuccessNotice] = useState<string | null>(null);

  if (!isOpen || !detail) return null;

  const { incident, reports, auditLogs } = detail;

  const handleClaim = async (reason?: string) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccessNotice(null);
    try {
      const updated = await adminIncidentService.claimIncident(incident.id, reason);
      onUpdated(updated);
      setActiveDialog(null);
      setActionSuccessNotice('Incident triage claimed successfully.');
    } catch (err: unknown) {
      setActionError((err as Error).message || 'Failed to claim incident.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleActivate = async (payload: { safe_summary: string; reason?: string }) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccessNotice(null);
    try {
      const updated = await adminIncidentService.activateIncident(incident.id, payload);
      onUpdated(updated);
      setActiveDialog(null);
      setActionSuccessNotice('Incident activated and broadcast to public feed.');
    } catch (err: unknown) {
      setActionError((err as Error).message || 'Failed to activate incident.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolve = async (resolution_reason: string) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccessNotice(null);
    try {
      const updated = await adminIncidentService.resolveIncident(incident.id, resolution_reason);
      onUpdated(updated);
      setActiveDialog(null);
      setActionSuccessNotice('Incident resolved successfully.');
    } catch (err: unknown) {
      setActionError((err as Error).message || 'Failed to resolve incident.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (rejection_reason: string) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccessNotice(null);
    try {
      const updated = await adminIncidentService.rejectIncident(incident.id, rejection_reason);
      onUpdated(updated);
      setActiveDialog(null);
      setActionSuccessNotice('Incident rejected.');
    } catch (err: unknown) {
      setActionError((err as Error).message || 'Failed to reject incident.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRetentionHold = async (hold: boolean, reason: string) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccessNotice(null);
    try {
      const updated = await adminIncidentService.setRetentionHold(incident.id, hold, reason);
      onUpdated(updated);
      setActiveDialog(null);
      setActionSuccessNotice(
        hold ? 'Administrative retention hold applied.' : 'Retention hold lifted.',
      );
    } catch (err: unknown) {
      setActionError((err as Error).message || 'Failed to update retention hold.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviseSummary = async (payload: { safe_summary: string; reason: string }) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccessNotice(null);
    try {
      const res = await adminIncidentService.reviseIncidentSummary(incident.id, {
        safe_summary: payload.safe_summary,
        reason: payload.reason,
        expected_version: incident.row_version,
      });
      const rawRes = res as unknown as Record<string, unknown>;
      const updatedDetail: IncidentDetail =
        'reports' in rawRes || 'linked_reports' in rawRes
          ? (res as unknown as IncidentDetail)
          : res.incident;
      onUpdated(updatedDetail);
      setActiveDialog(null);
      setActionSuccessNotice('Public safety advisory summary revised successfully.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnlinkReport = async (payload: { reportId: string; reason: string }) => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccessNotice(null);
    try {
      const res = await adminIncidentService.unlinkReport(incident.id, payload.reportId, {
        reason: payload.reason,
        expected_version: incident.row_version,
      });
      onUpdated(res.sourceIncident);
      setActiveDialog(null);
      setSelectedReportForAction(null);
      setActionSuccessNotice(
        `Report detached into new pending incident ${res.newIncident.incident.public_id}.`,
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleMergeReport = async (payload: {
    targetIncidentId: string;
    targetVersion: number;
    reason: string;
  }) => {
    if (!selectedReportForAction) return;
    setActionLoading(true);
    setActionError(null);
    setActionSuccessNotice(null);
    try {
      const res = await adminIncidentService.mergeReport(payload.targetIncidentId, {
        report_id: selectedReportForAction.id,
        reason: payload.reason,
        expected_version: payload.targetVersion,
        source_expected_version: incident.row_version,
      });
      onUpdated(res.sourceIncident);
      setActiveDialog(null);
      setSelectedReportForAction(null);
      setActionSuccessNotice(
        `Report merged into destination incident ${res.targetIncident.incident.public_id}.`,
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="incident-modal-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !activeDialog) {
          onClose();
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !activeDialog) {
          onClose();
        }
      }}
    >
      <div className="bg-[var(--color-bg-surface)] rounded-xl max-w-4xl w-full my-8 max-h-[90vh] flex flex-col shadow-xl border border-[var(--color-border-strong)] overflow-hidden">
        {/* Clean White Modal Header */}
        <div className="px-6 py-4 bg-[var(--color-bg-surface)] border-b border-[var(--color-border-subtle)] flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="incident-modal-title"
                className="text-lg font-semibold font-mono tracking-tight text-[var(--color-text-heading)]"
              >
                {incident.public_id}
              </h2>
              <span className="text-[11px] bg-[var(--color-bg-subtle)] text-[var(--color-text-heading)] font-semibold px-2 py-0.5 rounded-md border border-[var(--color-border-subtle)]">
                {incident.status}
              </span>
              <span className="text-[11px] bg-[var(--color-bg-accent-subtle)] text-[var(--color-accent)] font-medium px-2 py-0.5 rounded-md border border-[var(--color-accent)]/20">
                {incident.category_code.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                First reported {new Date(incident.first_reported_at).toLocaleString()} ·{' '}
                {incident.report_count} {incident.report_count === 1 ? 'Report' : 'Reports'} Linked
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close incident details dialog"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)] hover:bg-[var(--color-bg-canvas)] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Action Error Banner */}
        {actionError && (
          <div
            role="alert"
            className="bg-red-50/70 border-b border-red-200 px-6 py-3 text-xs text-red-900 font-medium"
          >
            Error: {actionError}
          </div>
        )}

        {/* Action Success Banner */}
        {actionSuccessNotice && (
          <div
            role="status"
            className="bg-emerald-50/70 border-b border-emerald-200 px-6 py-2.5 text-xs text-emerald-900 font-medium flex items-center justify-between"
          >
            <span>{actionSuccessNotice}</span>
            <button
              type="button"
              onClick={() => setActionSuccessNotice(null)}
              aria-label="Dismiss notice"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-emerald-700 hover:text-emerald-950 cursor-pointer rounded-lg"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-[var(--color-text-primary)]">
          {/* Retention Hold Warning Banner */}
          {incident.retention_hold && (
            <div className="bg-purple-50/70 border border-purple-200 border-l-[3px] border-l-purple-700 rounded-lg p-4 flex items-start gap-3 text-xs text-purple-950">
              <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-purple-950">Administrative Retention Hold Active</p>
                <p className="mt-0.5">{incident.retention_hold_reason}</p>
                <p className="text-[11px] text-purple-800 mt-1 font-mono">
                  Applied by {incident.retention_hold_by_username || 'SUPERADMIN'} on{' '}
                  {incident.retention_hold_at
                    ? new Date(incident.retention_hold_at).toLocaleString()
                    : 'Recorded'}
                </p>
              </div>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <span className="font-semibold text-[var(--color-text-heading)] block">
                Moderation Actions
              </span>
              <span className="text-[var(--color-text-secondary)]">
                Assigned Moderator:{' '}
                <strong className="text-[var(--color-text-heading)]">
                  {incident.assigned_admin_username || 'Unassigned'}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {incident.status === 'PENDING' && !incident.assigned_admin_id && (
                <button
                  type="button"
                  onClick={() => setActiveDialog('CLAIM')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Assign to Me</span>
                </button>
              )}

              {(incident.status === 'PENDING' || incident.status === 'UNDER_REVIEW') && (
                <button
                  type="button"
                  onClick={() => setActiveDialog('ACTIVATE')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Publish Public Notice</span>
                </button>
              )}

              {incident.status === 'ACTIVE' && (
                <button
                  type="button"
                  onClick={() => setActiveDialog('REVISE_SUMMARY')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <FileEdit className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit Public Summary</span>
                </button>
              )}

              {incident.status === 'ACTIVE' && (
                <button
                  type="button"
                  onClick={() => setActiveDialog('RESOLVE')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Resolve Incident</span>
                </button>
              )}

              {(incident.status === 'PENDING' || incident.status === 'UNDER_REVIEW') && (
                <button
                  type="button"
                  onClick={() => setActiveDialog('REJECT')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 bg-red-700 hover:bg-red-800 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reject Report</span>
                </button>
              )}

              {currentUser.role === 'SUPERADMIN' && (
                <button
                  type="button"
                  onClick={() => setActiveDialog('HOLD')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-canvas)] text-purple-900 border border-purple-300 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-700" aria-hidden="true" />
                  <span>Retention Hold</span>
                </button>
              )}
            </div>
          </div>

          {/* Safe Public Advisory Display */}
          {incident.safe_public_summary && (
            <div className="bg-[var(--color-bg-accent-subtle)] border border-[var(--color-accent)]/20 rounded-xl p-4 space-y-1">
              <span className="text-xs font-semibold text-[var(--color-accent)] block">
                Approved Public Safety Notice (Active)
              </span>
              <p className="text-sm text-[var(--color-text-heading)] leading-relaxed">
                {incident.safe_public_summary}
              </p>
            </div>
          )}

          {/* Location Summary Sheet */}
          <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-subtle)] divide-y divide-[var(--color-border-subtle)] overflow-hidden">
            <div className="px-4 py-3 flex items-center gap-2 text-xs font-semibold text-[var(--color-text-heading)]">
              <MapPin className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
              <span>Location Summary</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--color-border-subtle)] text-xs">
              <div className="p-3.5">
                <span className="text-[11px] font-medium text-[var(--color-text-secondary)] block mb-1">
                  GPS Coordinates
                </span>
                <p className="font-mono font-semibold text-[var(--color-text-heading)]">
                  {formatCoordinates(incident.display_lat, incident.display_lon) ?? (
                    <span className="text-[var(--color-text-secondary)] font-sans font-normal">
                      Not available
                    </span>
                  )}
                </p>
              </div>

              <div className="p-3.5">
                <span className="text-[11px] font-medium text-[var(--color-text-secondary)] block mb-1">
                  Campus Place
                </span>
                <p className="font-medium text-[var(--color-text-heading)]">
                  {reports[0]?.place_name_snapshot || 'General Campus'}
                </p>
              </div>

              <div className="p-3.5">
                <span className="text-[11px] font-medium text-[var(--color-text-secondary)] block mb-1">
                  Nearby Landmark
                </span>
                <p className="font-medium text-[var(--color-text-heading)]">
                  {reports[0]?.landmark_description || 'None provided'}
                </p>
              </div>
            </div>
          </div>

          {/* Linked Anonymous Reports */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-heading)]">
              <FileText className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
              <span>Linked Anonymous Reports ({reports.length})</span>
            </div>

            <div className="divide-y divide-[var(--color-border-subtle)] border border-[var(--color-border-subtle)] rounded-xl bg-[var(--color-bg-surface)]">
              {reports.map((report, idx) => (
                <div key={report.id} className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[var(--color-text-heading)]">
                        Report #{idx + 1} · {report.receipt_id.slice(0, 8)}
                      </span>
                      {report.match_method === 'CREATION' && (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[11px] font-medium px-2 py-0.5 rounded-md border border-emerald-200">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          Initial Report
                        </span>
                      )}
                      {report.match_method === 'SUGGESTED' && (
                        <span
                          title="Nearby report linked by location and category."
                          className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-[11px] font-medium px-2 py-0.5 rounded-md border border-amber-200"
                        >
                          <Compass className="w-3 h-3" aria-hidden="true" />
                          Suggested Match
                        </span>
                      )}
                      {report.match_method === 'ADMIN' && (
                        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 text-[11px] font-medium px-2 py-0.5 rounded-md border border-blue-200">
                          <GitMerge className="w-3 h-3" aria-hidden="true" />
                          Manually Merged
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px]">
                      {new Date(report.submitted_at).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[var(--color-text-primary)] leading-relaxed bg-[var(--color-bg-subtle)] px-3.5 py-2.5 rounded-lg border border-[var(--color-border-subtle)]">
                    &ldquo;{report.description}&rdquo;
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--color-text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Layers className="w-3 h-3" aria-hidden="true" />
                        {report.location_source}
                      </span>
                      {formatCoordinates(report.incident_lat, report.incident_lon) && (
                        <span className="font-mono">
                          {formatCoordinates(report.incident_lat, report.incident_lon)}
                        </span>
                      )}
                      {report.place_name_snapshot && (
                        <span className="font-medium text-[var(--color-text-heading)]">
                          {report.place_name_snapshot}
                        </span>
                      )}
                      {report.is_test && (
                        <span className="bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded-md text-[11px] font-medium">
                          TEST REPORT
                        </span>
                      )}
                    </div>

                    {incident.status !== 'RESOLVED' && incident.status !== 'REJECTED' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedReportForAction(report);
                            setActiveDialog('UNLINK');
                          }}
                          className="min-h-[44px] inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 transition-colors cursor-pointer"
                          title="Detach this report into a separate pending incident"
                        >
                          <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Unlink</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedReportForAction(report);
                            setActiveDialog('MERGE');
                          }}
                          className="min-h-[44px] inline-flex items-center gap-1 text-xs font-medium text-blue-800 hover:bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 transition-colors cursor-pointer"
                          title="Move this report to another existing incident"
                        >
                          <GitMerge className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Move</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit History Timeline */}
          <div className="pt-3 border-t border-[var(--color-border-subtle)]">
            <AuditHistoryView logs={auditLogs} />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-[var(--color-bg-subtle)] border-t border-[var(--color-border-subtle)] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 text-xs font-medium text-[var(--color-text-heading)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-canvas)] border border-[var(--color-border-strong)] rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      {/* Subdialogs */}
      <ClaimDialog
        isOpen={activeDialog === 'CLAIM'}
        onClose={() => setActiveDialog(null)}
        onConfirm={handleClaim}
        loading={actionLoading}
      />

      <ActivateDialog
        isOpen={activeDialog === 'ACTIVATE'}
        onClose={() => setActiveDialog(null)}
        onConfirm={handleActivate}
        loading={actionLoading}
        defaultSummary={incident.safe_public_summary}
      />

      <ResolveDialog
        isOpen={activeDialog === 'RESOLVE'}
        onClose={() => setActiveDialog(null)}
        onConfirm={handleResolve}
        loading={actionLoading}
      />

      <RejectDialog
        isOpen={activeDialog === 'REJECT'}
        onClose={() => setActiveDialog(null)}
        onConfirm={handleReject}
        loading={actionLoading}
      />

      <RetentionHoldDialog
        isOpen={activeDialog === 'HOLD'}
        onClose={() => setActiveDialog(null)}
        onConfirm={handleRetentionHold}
        loading={actionLoading}
        currentHold={incident.retention_hold}
      />

      <ReviseSummaryDialog
        isOpen={activeDialog === 'REVISE_SUMMARY'}
        onClose={() => setActiveDialog(null)}
        onConfirm={handleReviseSummary}
        loading={actionLoading}
        currentSummary={incident.safe_public_summary}
        currentVersion={incident.row_version}
      />

      <UnlinkReportDialog
        isOpen={activeDialog === 'UNLINK'}
        onClose={() => {
          setActiveDialog(null);
          setSelectedReportForAction(null);
        }}
        report={selectedReportForAction}
        incidentPublicId={incident.public_id}
        totalReportsOnIncident={reports.length}
        currentVersion={incident.row_version}
        onConfirm={handleUnlinkReport}
        loading={actionLoading}
      />

      <MergeReportDialog
        isOpen={activeDialog === 'MERGE'}
        onClose={() => {
          setActiveDialog(null);
          setSelectedReportForAction(null);
        }}
        report={selectedReportForAction}
        currentIncidentId={incident.id}
        currentIncidentPublicId={incident.public_id}
        currentIncidentStatus={incident.status}
        currentIncidentVersion={incident.row_version}
        totalReportsOnIncident={reports.length}
        onConfirm={handleMergeReport}
        loading={actionLoading}
      />
    </div>
  );
};
