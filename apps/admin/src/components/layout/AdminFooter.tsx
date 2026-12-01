import React from 'react';
import { Lock, Clock } from 'lucide-react';

export const AdminFooter: React.FC = () => {
  return (
    <footer className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] py-4 px-6 text-xs text-[var(--color-text-secondary)]">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-2 text-[var(--color-text-heading)] font-medium">
          <Lock className="w-3.5 h-3.5 text-[var(--color-accent)]" aria-hidden="true" />
          <span>Campus Safety Operations · Protected Session</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" aria-hidden="true" />
            <span>Auto Sign-Out: 30m idle · 12h max</span>
          </span>
          <span className="text-[var(--color-border-strong)]" aria-hidden="true">
            |
          </span>
          <span>Yaba College of Technology</span>
        </div>
      </div>
    </footer>
  );
};
