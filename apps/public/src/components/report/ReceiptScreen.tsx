import React, { useState, useEffect } from 'react';
import type { CreateReportResponse, ReceiptStatusResponse } from '@yctalert/contracts';
import { Button } from '../common/Button.js';
import { fetchReceiptStatus } from '../../services/reportSubmissionService.js';
import {
  saveReceiptToSession,
  clearReceiptFromSession,
  purgeLegacyLocalStorageTokens,
  getReceiptFromSession,
} from '../../services/receiptSessionStorage.js';
import {
  ShieldAlert,
  CheckCircle,
  Copy,
  Download,
  Eye,
  EyeOff,
  RefreshCw,
  PlusCircle,
  Clock,
  Radio,
  FileCheck2,
} from 'lucide-react';

interface ReceiptScreenProps {
  receipt: CreateReportResponse;
  onReset: () => void;
}

export const ReceiptScreen: React.FC<ReceiptScreenProps> = ({ receipt, onReset }) => {
  const [showToken, setShowToken] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusData, setStatusData] = useState<ReceiptStatusResponse | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [savedInSession, setSavedInSession] = useState(true);

  const shortRef =
    receipt.reference_number || `#REF-${receipt.receipt_id.slice(0, 8).toUpperCase()}`;

  useEffect(() => {
    // Purge legacy plaintext localStorage tokens from previous versions
    purgeLegacyLocalStorageTokens();

    // Persist credentials in session-scoped storage (bounded to browser tab lifecycle)
    const stored = saveReceiptToSession({
      receipt_id: receipt.receipt_id,
      receipt_token: receipt.receipt_token,
      short_ref: shortRef,
      received_at: receipt.received_at,
    });
    setSavedInSession(stored);
  }, [receipt.receipt_id, receipt.receipt_token, shortRef, receipt.received_at]);

  const handleClearFromSession = () => {
    clearReceiptFromSession(receipt.receipt_id);
    purgeLegacyLocalStorageTokens();
    setSavedInSession(false);
  };

  const currentStatus = statusData?.delivery_status || receipt.delivery_status;
  const statusMessage =
    statusData?.status_message ||
    receipt.message ||
    'Report received and waiting for safety team review.';
  const advisoryId = statusData?.public_advisory_id || null;

  const handleCopy = async () => {
    const textToCopy = [
      '--- YCT Alert Report Reference ---',
      `Reference: ${shortRef}`,
      `Receipt ID: ${receipt.receipt_id}`,
      `Security Key: ${receipt.receipt_token}`,
      `Submitted: ${new Date(receipt.received_at).toLocaleString()}`,
      'Notice: Reports are monitored by the campus safety review team.',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Failed to copy to clipboard', err);
    }
  };

  const handleDownload = () => {
    const content = [
      '====================================================',
      '               YCT ALERT REPORT RECEIPT             ',
      '====================================================',
      '',
      `Reference:     ${shortRef}`,
      `Receipt ID:    ${receipt.receipt_id}`,
      `Security Key:  ${receipt.receipt_token}`,
      `Submitted At:  ${receipt.received_at}`,
      `Status:        ${currentStatus}`,
      '',
      'SECURITY & PRIVACY NOTICE:',
      'Keep this file safe. This security key allows you to check',
      'the status of your report.',
      '====================================================',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yct-alert-receipt-${receipt.receipt_id.slice(0, 8)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCheckStatus = async () => {
    setIsRefreshing(true);
    setStatusError(null);
    try {
      const activeToken =
        receipt.receipt_token || getReceiptFromSession(receipt.receipt_id)?.receipt_token;

      if (!activeToken) {
        setStatusError(
          'Security key is not available in active session. Please refer to your downloaded receipt.',
        );
        setIsRefreshing(false);
        return;
      }

      const updated = await fetchReceiptStatus(receipt.receipt_id, activeToken);
      setStatusData(updated);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : (err as { message?: string })?.message;
      setStatusError(msg || 'Failed to refresh status.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'RECEIVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-900 border border-blue-200">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>RECEIVED</span>
          </span>
        );
      case 'UNDER_REVIEW':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200">
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>UNDER REVIEW</span>
          </span>
        );
      case 'PUBLISHED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-900 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>PUBLISHED (ACTIVE)</span>
          </span>
        );
      case 'RESOLVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
            <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>RESOLVED</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
            <span>CLOSED (NOT PUBLISHED)</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Main Receipt Sheet */}
      <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-xl divide-y divide-[var(--color-border-subtle)]">
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--color-bg-accent-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
              <CheckCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--color-text-heading)]">
                Report Received
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Sent to the Campus Safety review team.
              </p>
            </div>
          </div>
          {renderStatusBadge(currentStatus)}
        </div>

        {/* Reference Number Block */}
        <div className="p-5 sm:p-6 bg-[var(--color-bg-subtle)] space-y-3">
          <div>
            <span className="text-xs font-medium text-[var(--color-text-secondary)] block">
              Report Reference Number
            </span>
            <div className="text-2xl sm:text-3xl font-semibold font-mono tracking-tight text-[var(--color-text-heading)] mt-1">
              {shortRef}
            </div>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1">
              Quote this reference if you contact campus security about this incident.
            </p>
          </div>
          <div>
            <Button
              type="button"
              variant="primary"
              onClick={handleCheckStatus}
              disabled={isRefreshing}
              className="w-full sm:w-auto justify-center text-xs"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${isRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? 'Checking Status...' : 'Track Report Status'}</span>
            </Button>
          </div>
        </div>

        {/* Actions */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={handleCopy}
              className="flex-1 justify-center text-xs sm:text-sm"
            >
              <Copy className="w-4 h-4 mr-2" aria-hidden="true" />
              <span>{copied ? 'Copied Reference' : 'Copy Reference'}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleDownload}
              className="flex-1 justify-center text-xs sm:text-sm"
            >
              <Download className="w-4 h-4 mr-2" aria-hidden="true" />
              <span>Download Receipt (.txt)</span>
            </Button>
          </div>

          {/* Technical Verification Details (Collapsible) */}
          <details className="group border border-[var(--color-border-subtle)] rounded-lg px-4 py-2 bg-[var(--color-bg-subtle)]">
            <summary className="cursor-pointer min-h-[44px] font-medium text-xs sm:text-sm text-[var(--color-text-heading)] flex items-center justify-between select-none rounded-lg">
              <span>Technical Verification Details</span>
              <span className="text-xs text-[var(--color-accent)] font-medium group-open:hidden">Show</span>
              <span className="text-xs text-[var(--color-accent)] font-medium hidden group-open:inline">
                Hide
              </span>
            </summary>
            <div className="mt-2 space-y-3 pt-3 pb-2 border-t border-[var(--color-border-subtle)] text-xs font-mono">
              <div>
                <span className="text-[var(--color-text-secondary)] block text-xs font-sans mb-1">
                  Full Receipt Identifier
                </span>
                <div className="p-2.5 bg-[var(--color-bg-surface)] rounded-lg text-[var(--color-text-heading)] break-all border border-[var(--color-border-subtle)] select-all">
                  {receipt.receipt_id}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[var(--color-text-secondary)] text-xs font-sans">
                    Security Access Key
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    className="min-h-[44px] px-2 text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] font-sans text-xs font-medium flex items-center gap-1 cursor-pointer rounded-lg"
                  >
                    {showToken ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mask</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reveal</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="p-2.5 bg-[var(--color-bg-surface)] rounded-lg text-[var(--color-text-heading)] break-all border border-[var(--color-border-subtle)] select-all">
                  {showToken ? receipt.receipt_token : 'tok_••••••••••••••••••••••••••••••••'}
                </div>
              </div>
              <div className="flex items-center justify-between pt-1 text-xs font-sans text-[var(--color-text-secondary)]">
                <span>Timestamp</span>
                <span className="text-[var(--color-text-heading)] font-mono">
                  {new Date(receipt.received_at).toLocaleString()}
                </span>
              </div>
            </div>
          </details>

          {/* Session Storage Privacy Note */}
          <div className="p-3.5 bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg text-xs text-[var(--color-text-secondary)] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-[var(--color-text-heading)] mb-0.5">
                Session Security
              </p>
              {savedInSession ? (
                <p>
                  Credentials stay only in this browser tab session and are never persisted in
                  localStorage.
                </p>
              ) : (
                <p>Session credentials cleared. This browser tab no longer retains access keys.</p>
              )}
            </div>
            {savedInSession && (
              <button
                type="button"
                onClick={handleClearFromSession}
                className="min-h-[44px] px-2 text-xs text-rose-700 hover:text-rose-900 font-semibold underline shrink-0 cursor-pointer self-start sm:self-center rounded-lg"
              >
                Clear from session
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Status Tracking Sheet */}
      <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">
              Report Review Status
            </h3>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{statusMessage}</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCheckStatus}
            disabled={isRefreshing}
            className="text-xs shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        </div>

        {advisoryId && (
          <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg text-xs text-emerald-900">
            <span className="font-semibold">Public Campus Advisory Reference: </span>
            <span className="font-mono">{advisoryId}</span>
          </div>
        )}

        {statusError && (
          <div role="alert" className="p-3 bg-red-50/70 border border-red-200 rounded-lg text-xs text-red-900">
            {statusError}
          </div>
        )}
      </div>

      {/* Emergency Note & Start New Report */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)] px-1">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
          <span>In an immediate life-threatening emergency, call campus security directly.</span>
        </div>

        <Button
          type="button"
          variant="primary"
          size="lg"
          onClick={onReset}
          className="w-full justify-center"
        >
          <PlusCircle className="w-4 h-4 mr-2" aria-hidden="true" />
          <span>Submit Another Report</span>
        </Button>
      </div>
    </div>
  );
};
