import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export type BannerVariant = 'error' | 'warning' | 'info' | 'success';

interface AlertBannerProps {
  variant?: BannerVariant;
  title?: string;
  children: React.ReactNode;
  id?: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  variant = 'info',
  title,
  children,
  id,
}) => {
  const styles = {
    error: {
      container: 'bg-red-50/70 border-red-200 border-l-[3px] border-l-red-600 text-red-950',
      icon: <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />,
      titleColor: 'text-red-900',
    },
    warning: {
      container: 'bg-amber-50/70 border-amber-200 border-l-[3px] border-l-amber-600 text-amber-950',
      icon: <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />,
      titleColor: 'text-amber-900',
    },
    info: {
      container: 'bg-[var(--color-bg-subtle)] border-[var(--color-border-subtle)] border-l-[3px] border-l-[var(--color-accent)] text-[var(--color-text-heading)]',
      icon: <Info className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" aria-hidden="true" />,
      titleColor: 'text-[var(--color-text-heading)]',
    },
    success: {
      container: 'bg-emerald-50/70 border-emerald-200 border-l-[3px] border-l-emerald-700 text-emerald-950',
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />,
      titleColor: 'text-emerald-900',
    },
  }[variant];

  return (
    <div
      id={id}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className={`border rounded-lg p-3.5 text-xs sm:text-[13px] flex items-start gap-2.5 ${styles.container}`}
    >
      {styles.icon}
      <div className="space-y-0.5 flex-1">
        {title && <p className={`font-semibold ${styles.titleColor}`}>{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
};
