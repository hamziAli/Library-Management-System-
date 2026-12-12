import React from 'react';

export function ProgressBar({ value = 0, max = 100, tone = 'primary', label }) {
  const pct = Math.min(100, Math.max(0, Math.round((value / Math.max(1, max)) * 100)));
  const colorMap = {
    primary: 'var(--color-primary-600)',
    success: 'var(--color-success-600)',
    warning: 'var(--color-warning-600)',
    danger: 'var(--color-danger-600)',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || `${pct}% elapsed`}
        style={{
          height: 8,
          width: '100%',
          backgroundColor: 'var(--color-surface-2)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
          border: '1px solid var(--color-border)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            backgroundColor: colorMap[tone] || colorMap.primary,
            transition: 'width var(--duration-normal) var(--ease-out)',
          }}
        />
      </div>
      {label && (
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
          {label}
        </span>
      )}
    </div>
  );
}
