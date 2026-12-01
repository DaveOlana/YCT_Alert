import React, { useState, useEffect } from 'react';
import { RefreshCw, Filter, Inbox } from 'lucide-react';
import type {
  IncidentSummary,
  IncidentStatusFilter,
  IncidentQueueResponse,
} from '../../types/admin.js';
import { adminIncidentService } from '../../services/adminIncidentService.js';
import { IncidentCard } from './IncidentCard.js';

interface ReviewQueueProps {
  onInspect: (incidentId: string) => void;
  refreshTrigger: number;
}

export const ReviewQueue: React.FC<ReviewQueueProps> = ({ onInspect, refreshTrigger }) => {
  const [statusFilter, setStatusFilter] = useState<IncidentStatusFilter>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<IncidentQueueResponse>({
    items: [],
    total: 0,
    page: 1,
    limit: 25,
    counts: { all: 0, pending: 0, under_review: 0, active: 0, resolved: 0, rejected: 0 },
  });

  const loadQueue = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminIncidentService.getQueue({
        status: statusFilter,
        category: categoryFilter || undefined,
      });
      setData(res);
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to load moderation queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, [statusFilter, categoryFilter, refreshTrigger]);

  const tabs: { key: IncidentStatusFilter; label: string; count: number }[] = [
    { key: 'ALL', label: 'All Incidents', count: data.counts.all },
    { key: 'PENDING', label: 'Pending Review', count: data.counts.pending },
    { key: 'UNDER_REVIEW', label: 'Under Review', count: data.counts.under_review },
    { key: 'ACTIVE', label: 'Active Notices', count: data.counts.active },
    { key: 'RESOLVED', label: 'Resolved', count: data.counts.resolved },
    { key: 'REJECTED', label: 'Rejected', count: data.counts.rejected },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--color-text-heading)]">
            Incident Moderation Queue
          </h2>
          <p className="text-xs sm:text-[13px] text-[var(--color-text-secondary)] mt-0.5">
            Triage incoming student reports, verify campus safety notices, and manage incident lifecycles.
          </p>
        </div>
      </div>

      {/* Unified Segmented Overview Strip */}
      <section
        aria-label="Incident queue overview"
        className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-subtle)] grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[var(--color-border-subtle)] overflow-hidden"
      >
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">Pending Review</p>
          <p className="text-2xl font-semibold font-mono tracking-tight text-amber-800 mt-1">
            {data.counts.pending}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">Under Review</p>
          <p className="text-2xl font-semibold font-mono tracking-tight text-indigo-800 mt-1">
            {data.counts.under_review}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">Active Notices</p>
          <p className="text-2xl font-semibold font-mono tracking-tight text-emerald-800 mt-1">
            {data.counts.active}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">Resolved</p>
          <p className="text-2xl font-semibold font-mono tracking-tight text-[var(--color-text-heading)] mt-1">
            {data.counts.resolved}
          </p>
        </div>
      </section>

      {/* Filters and Tabs Toolbar */}
      <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-subtle)] divide-y divide-[var(--color-border-subtle)]">
        <div className="p-3 sm:px-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Status filters">
            {tabs.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)] font-semibold'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-canvas)] hover:text-[var(--color-text-heading)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-md font-mono ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-heading)] border border-[var(--color-border-subtle)]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={loadQueue}
            disabled={loading}
            className="min-h-[44px] flex items-center gap-1.5 text-xs text-[var(--color-text-heading)] bg-[var(--color-bg-subtle)] hover:bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh queue"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>

        <div className="px-4 py-2.5 bg-[var(--color-bg-subtle)] rounded-b-xl flex items-center gap-3">
          <label
            htmlFor="category-filter"
            className="flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)] font-medium"
          >
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Category</span>
          </label>

          <select
            id="category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[44px] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-lg px-3 py-1.5 text-xs text-[var(--color-text-heading)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)] cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="FIRE_OR_SMOKE">Fire or Smoke</option>
            <option value="MEDICAL_EMERGENCY">Medical Emergency</option>
            <option value="PHYSICAL_HAZARD">Physical Hazard</option>
            <option value="SECURITY_INCIDENT">Security Incident</option>
            <option value="OTHER_URGENT">Other Urgent</option>
          </select>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="bg-red-50/70 border border-red-200 border-l-[3px] border-l-red-600 text-red-900 rounded-xl p-4 text-xs font-medium"
        >
          Error: {error}
        </div>
      )}

      {/* Loading state */}
      {loading && data.items.length === 0 && (
        <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-subtle)] text-center py-14 text-sm text-[var(--color-text-secondary)] space-y-2">
          <RefreshCw className="w-5 h-5 mx-auto animate-spin text-[var(--color-accent)]" aria-hidden="true" />
          <p className="text-xs font-medium">Loading incident queue...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && data.items.length === 0 && (
        <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-subtle)] p-12 text-center space-y-2.5">
          <div className="w-10 h-10 mx-auto bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] rounded-lg flex items-center justify-center">
            <Inbox className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-[15px] font-semibold text-[var(--color-text-heading)]">
            No Incidents Found
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)] max-w-sm mx-auto leading-relaxed">
            No incidents match the current filter criteria. New incoming reports will appear here for
            triage.
          </p>
        </div>
      )}

      {/* Incident List */}
      <div className="space-y-3">
        {data.items.map((incident: IncidentSummary) => (
          <IncidentCard key={incident.id} incident={incident} onInspect={onInspect} />
        ))}
      </div>
    </div>
  );
};
