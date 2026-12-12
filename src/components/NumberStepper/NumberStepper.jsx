import React, { useId } from 'react';
import { Minus, Plus } from 'lucide-react';
import '../TextField/TextField.css';

export function NumberStepper({
  label,
  value = 1,
  onChange,
  min = 1,
  max = 50,
  hint,
  required = false,
}) {
  const id = useId();
  const num = Number(value) || min;

  const setClamped = (next) => {
    const clamped = Math.max(min, Math.min(max, Number(next) || min));
    onChange?.(clamped);
  };

  return (
    <div className="field">
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
          {required && (
            <span className="field-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <button
          type="button"
          aria-label={`Decrease ${label || 'value'}`}
          disabled={num <= min}
          onClick={() => setClamped(num - 1)}
          style={{
            width: 'var(--target-min)',
            height: 'var(--target-min)',
            borderRadius: 'var(--radius-md)',
            border: '1.5px solid var(--color-border-strong)',
            background: 'var(--color-surface)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Minus size={18} aria-hidden="true" />
        </button>

        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={num}
          onChange={(e) => onChange?.(e.target.value)}
          onBlur={(e) => setClamped(e.target.value)}
          className="field-input tabular-nums"
          style={{ width: 80, textAlign: 'center' }}
        />

        <button
          type="button"
          aria-label={`Increase ${label || 'value'}`}
          disabled={num >= max}
          onClick={() => setClamped(num + 1)}
          style={{
            width: 'var(--target-min)',
            height: 'var(--target-min)',
            borderRadius: 'var(--radius-md)',
            border: '1.5px solid var(--color-border-strong)',
            background: 'var(--color-surface)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Plus size={18} aria-hidden="true" />
        </button>

        <span className="field-hint">
          ({min}–{max})
        </span>
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}
