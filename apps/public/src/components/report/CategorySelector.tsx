import React from 'react';
import { CATEGORY_CATALOGUE, IncidentCategory } from '@yctalert/contracts';
import { Flame, HeartPulse, TriangleAlert, ShieldAlert, AlertCircle, Check } from 'lucide-react';

interface CategorySelectorProps {
  value: IncidentCategory | null;
  onChange: (category: IncidentCategory) => void;
  error?: string;
}

const CATEGORY_ICONS: Record<IncidentCategory, React.ReactElement> = {
  FIRE_OR_SMOKE: <Flame className="w-4 h-4" aria-hidden="true" />,
  MEDICAL_EMERGENCY: <HeartPulse className="w-4 h-4" aria-hidden="true" />,
  PHYSICAL_HAZARD: <TriangleAlert className="w-4 h-4" aria-hidden="true" />,
  SECURITY_INCIDENT: <ShieldAlert className="w-4 h-4" aria-hidden="true" />,
  OTHER_URGENT: <AlertCircle className="w-4 h-4" aria-hidden="true" />,
};

const URGENCY_STYLES: Record<string, string> = {
  CRITICAL: 'bg-rose-50 text-rose-800 border-rose-200',
  HIGH: 'bg-amber-50 text-amber-800 border-amber-200',
  MEDIUM: 'bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)] border-[var(--color-border-subtle)]',
};

export const CategorySelector: React.FC<CategorySelectorProps> = ({ value, onChange, error }) => {
  const categories = Object.values(CATEGORY_CATALOGUE);

  return (
    <fieldset className="space-y-3" aria-describedby={error ? 'category-error' : undefined}>
      <div className="flex items-baseline justify-between">
        <legend className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--color-text-heading)]">
          1. Incident Category <span className="text-rose-700" aria-hidden="true">*</span>
        </legend>
        <span className="text-xs text-[var(--color-text-secondary)]">Select one</span>
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        role="radiogroup"
        aria-label="Incident Categories"
      >
        {categories.map((cat) => {
          const isSelected = value === cat.code;
          const urgencyClass = URGENCY_STYLES[cat.urgencyLevel] || URGENCY_STYLES.MEDIUM;

          return (
            <label
              key={cat.code}
              className={`relative flex flex-col justify-between p-4 rounded-xl border cursor-pointer transition-colors min-h-[92px]
                has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--focus-ring-color)] has-[:focus-visible]:outline-hidden
                ${
                  isSelected
                    ? 'border-[var(--color-accent)] ring-1 ring-[var(--color-accent)] bg-[var(--color-bg-accent-subtle)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-subtle)]'
                }`}
            >
              <input
                type="radio"
                name="incident_category"
                value={cat.code}
                checked={isSelected}
                onChange={() => onChange(cat.code)}
                className="sr-only"
                aria-describedby={`desc-${cat.code}`}
              />

              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[var(--color-accent)] text-white'
                        : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-heading)] border border-[var(--color-border-subtle)]'
                    }`}
                  >
                    {CATEGORY_ICONS[cat.code]}
                  </div>
                  <span className="text-[14px] font-semibold text-[var(--color-text-heading)] leading-snug">
                    {cat.label}
                  </span>
                </div>

                {isSelected ? (
                  <div
                    className="w-5 h-5 rounded-md bg-[var(--color-accent)] text-white flex items-center justify-center shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                ) : (
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-md border shrink-0 ${urgencyClass}`}
                  >
                    {cat.urgencyLevel}
                  </span>
                )}
              </div>

              <p
                id={`desc-${cat.code}`}
                className="text-xs text-[var(--color-text-secondary)] mt-2.5 leading-relaxed"
              >
                {cat.description}
              </p>
            </label>
          );
        })}
      </div>

      {error && (
        <p id="category-error" className="text-xs font-medium text-rose-700 mt-1" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
};
