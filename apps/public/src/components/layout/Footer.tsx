import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="max-w-2xl mx-auto w-full py-8 px-4 sm:px-0 text-center text-xs text-[var(--color-text-secondary)] space-y-1.5 border-t border-[var(--color-border-subtle)] mt-10">
      <p className="font-medium text-[var(--color-text-heading)]">
        Yaba College of Technology · Campus Safety Awareness Platform
      </p>
      <p className="leading-relaxed max-w-lg mx-auto">
        Reports submitted through this platform assist campus security and safety personnel. In an
        immediate life-threatening situation, call the campus emergency hotline.
      </p>
    </footer>
  );
};
