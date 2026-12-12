import React, { useId } from 'react';
import { formatRelativeDue } from '../../model/schema';
import '../TextField/TextField.css';

export function DatePicker({
  label,
  value,
  onChange,
  min,
  max,
  hint,
  error,
  showRelative = true,
}) {
  const id = useId();
  const rel = showRelative && value ? formatRelativeDue(value) : '';

  return (
    <div className="field">
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        <input
          id={id}
          type="date"
          value={value || ''}
          min={min}
          max={max}
          onChange={(e) => onChange?.(e.target.value)}
          className={`field-input ${error ? 'is-error' : ''}`}
          style={{ width: 'auto', minWidth: 180 }}
        />
        {rel && (
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
            ({rel})
          </span>
        )}
      </div>
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
