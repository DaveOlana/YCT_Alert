import React from 'react';
import { ShieldAlert, LogOut, ShieldCheck, Layers, Users } from 'lucide-react';
import type { AdminUser } from '../../types/admin.js';

interface AdminHeaderProps {
  user: AdminUser;
  onLogout: () => void;
  activeTab: 'INCIDENTS' | 'USERS';
  onTabChange: (tab: 'INCIDENTS' | 'USERS') => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  user,
  onLogout,
  activeTab,
  onTabChange,
}) => {
  return (
    <header className="bg-[var(--color-bg-surface)]/95 backdrop-blur-md border-b border-[var(--color-border-subtle)] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8 h-full">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 bg-[var(--color-accent)] text-white rounded-lg flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--color-text-heading)] leading-tight">
                  YCT Alert
                </h1>
                <span className="text-[11px] font-medium bg-[var(--color-bg-accent-subtle)] text-[var(--color-accent)] border border-[var(--color-accent)]/20 px-1.5 py-0.5 rounded-md">
                  Moderation
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] leading-tight">
                Campus Safety Console
              </p>
            </div>
          </div>

          {/* Primary Desktop Navigation Tabs */}
          <nav aria-label="Primary sections" className="hidden sm:flex items-center gap-1 h-full">
            <button
              type="button"
              aria-current={activeTab === 'INCIDENTS' ? 'page' : undefined}
              onClick={() => onTabChange('INCIDENTS')}
              className={`min-h-[44px] h-full inline-flex items-center gap-1.5 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'INCIDENTS'
                  ? 'border-[var(--color-accent)] text-[var(--color-text-heading)]'
                  : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Incident Queue</span>
            </button>

            {user.role === 'SUPERADMIN' && (
              <button
                type="button"
                aria-current={activeTab === 'USERS' ? 'page' : undefined}
                onClick={() => onTabChange('USERS')}
                className={`min-h-[44px] h-full inline-flex items-center gap-1.5 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'USERS'
                    ? 'border-[var(--color-accent)] text-[var(--color-text-heading)]'
                    : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]'
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>User Governance</span>
              </button>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] px-3 py-1.5 rounded-lg">
            <ShieldCheck className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
            <div className="text-left">
              <span className="text-xs font-semibold text-[var(--color-text-heading)] block leading-tight">
                {user.username}
              </span>
              <span className="text-[11px] text-[var(--color-text-secondary)] font-mono uppercase tracking-wide block leading-tight">
                {user.role}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-heading)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-canvas)] border border-[var(--color-border-strong)] px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
            title="End administrative session"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
