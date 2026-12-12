import React, { forwardRef, useId } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import './TextField.css';

export const TextField = forwardRef(function TextField(
  {
    label,
    hint,
    error,
    valid = false,
    required = false,
    maxLength,
    showCounter = false,
    prefixIcon: PrefixIcon,
    suffix,
    value = '',
    id: propId,
    className = '',
    as = 'input',
    ...props
  },
  ref
) {
  const autoId = useId();
  const id = propId || autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  const Component = as;
  const len = typeof value === 'string' ? value.length : 0;
  const displayCounter = showCounter || (maxLength && len > maxLength * 0.7);

  return (
    <div className={`field ${className}`.trim()}>
      {label && (
        <div className="field-label-row">
          <label htmlFor={id} className="field-label">
            {label}
            {required && (
              <span className="field-required" aria-hidden="true">
                *
              </span>
            )}
          </label>
          {displayCounter && (
            <span className="field-counter tabular-nums">
              {len}
              {maxLength ? `/${maxLength}` : ''}
            </span>
          )}
        </div>
      )}

      <div className="field-control">
        {PrefixIcon && (
          <span className="field-prefix" aria-hidden="true">
            <PrefixIcon size={18} strokeWidth={1.75} />
          </span>
        )}

        <Component
          ref={ref}
          id={id}
          value={value}
          maxLength={maxLength}
          aria-required={required || undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`field-input ${PrefixIcon ? 'has-prefix' : ''} ${
            suffix || valid ? 'has-suffix' : ''
          } ${error ? 'is-error' : valid ? 'is-valid' : ''}`.trim()}
          {...props}
        />

        {(suffix || valid) && (
          <div className="field-suffix">
            {valid && !error && (
              <Check size={16} className="field-valid-icon" aria-label="Valid" />
            )}
            {suffix}
          </div>
        )}
      </div>

      {hint && !error && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});
