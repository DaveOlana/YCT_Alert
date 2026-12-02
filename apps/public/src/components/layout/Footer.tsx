import React from 'react';
import { Download } from 'lucide-react';

const GITHUB_RELEASES_LATEST_URL =
  'https://github.com/DaveOlana/YCT_Alert/releases/latest';

export const Footer: React.FC = () => {
  return (
    <footer className="max-w-2xl mx-auto w-full py-8 px-4 sm:px-0 text-center text-xs text-[var(--color-text-secondary)] space-y-4 border-t border-[var(--color-border-subtle)] mt-10">
      {/* Restrained Android APK Download & Update Row */}
      <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-[var(--color-text-heading)]">
            YCT Alert for Android (v0.1.0)
          </p>
          <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
            Download the signed APK or check for updates on GitHub Releases. Android may prompt you
            to allow installation from this source.
          </p>
        </div>
        <a
          href={GITHUB_RELEASES_LATEST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] hover:bg-[var(--color-bg-canvas)] text-xs font-medium text-[var(--color-text-heading)] transition-colors shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[var(--color-accent)]" aria-hidden="true" />
          <span>Get Android APK</span>
        </a>
      </div>

      <div className="space-y-1.5">
        <p className="font-medium text-[var(--color-text-heading)]">
          Yaba College of Technology · Campus Safety Awareness Platform
        </p>
        <p className="leading-relaxed max-w-lg mx-auto">
          Reports submitted through this platform assist campus security and safety personnel. In an
          immediate life-threatening situation, call the campus emergency hotline.
        </p>
      </div>
    </footer>
  );
};
