import React from 'react';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="w-full">
      {/* Unified Minimal Top Bar */}
      <div className="bg-[var(--color-bg-surface)]/95 backdrop-blur-md border-b border-[var(--color-border-subtle)]">
        <div className="max-w-2xl mx-auto px-4 sm:px-0 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 bg-[var(--color-accent)] text-white rounded-lg flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--color-text-heading)] leading-tight">
                  YCT Alert
                </h1>
                <span className="text-[11px] font-medium text-[var(--color-text-secondary)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] px-1.5 py-0.5 rounded-md">
                  Preview
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] leading-tight">
                Yaba College of Technology · Campus Incident Reporting
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Restrained Safety Notice Strip */}
      <div className="max-w-2xl mx-auto w-full pt-5 px-4 sm:px-0">
        <div
          role="region"
          aria-label="Development status disclaimer"
          className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] border-l-[3px] border-l-amber-600 rounded-xl px-4 py-3.5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-xs leading-relaxed">
              <p className="font-semibold text-[var(--color-text-heading)]">
                Campus Safety Notice — Not for Direct Police or Fire Dispatch
              </p>
              <p className="text-[var(--color-text-secondary)]">
                Reports are sent directly to the Campus Safety review team. If you or someone else is
                in immediate physical danger, contact campus security or emergency authorities
                directly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
