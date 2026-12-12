import React, { useEffect, useId, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import '../TextField/TextField.css';
import './Autocomplete.css';

function HighlightMatch({ text = '', query = '' }) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return text;
  return (
    <>
      {text.slice(0, idx)}
      <strong style={{ color: 'var(--color-primary-700)' }}>
        {text.slice(idx, idx + q.length)}
      </strong>
      {text.slice(idx + q.length)}
    </>
  );
}

export function Autocomplete({
  label,
  hint,
  placeholder = 'Type to search…',
  value = '',
  onChange,
  options = [], // [{ id, title, subtitle, right }]
  recentOptions = [],
  onSelect,
  minChars = 2,
  scanTarget = false,
  focusOnMount = false,
  inputRef: externalRef,
}) {
  const id = useId();
  const listId = `${id}-listbox`;
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef(null);
  const internalRef = useRef(null);
  const ref = externalRef || internalRef;

  useEffect(() => {
    if (focusOnMount) {
      ref.current?.focus();
    }
  }, [focusOnMount, ref]);

  const trimmed = value.trim();
  const visibleItems =
    trimmed.length >= minChars
      ? options.slice(0, 6)
      : trimmed.length === 0
        ? recentOptions.slice(0, 4)
        : [];

  useEffect(() => {
    setActiveIdx(0);
  }, [value]);

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(visibleItems.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && open && visibleItems[activeIdx]) {
      e.preventDefault();
      onSelect?.(visibleItems[activeIdx]);
      setOpen(false);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="field autocomplete">
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <div className="field-control">
        <span className="field-prefix" aria-hidden="true">
          <Search size={18} strokeWidth={1.75} />
        </span>
        <input
          ref={ref}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open && visibleItems.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          data-scan-target={scanTarget ? 'true' : undefined}
          className={`field-input has-prefix ${value ? 'has-suffix' : ''}`}
          placeholder={placeholder}
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange?.(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />
        {value && (
          <div className="field-suffix">
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                onChange?.('');
                ref.current?.focus();
              }}
              style={{
                border: 'none',
                background: 'transparent',
                padding: 4,
                display: 'inline-flex',
                color: 'var(--color-text-muted)',
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {hint && <p className="field-hint">{hint}</p>}

      {open && visibleItems.length > 0 && (
        <div id={listId} role="listbox" className="autocomplete-list">
          {trimmed.length === 0 && recentOptions.length > 0 && (
            <div className="autocomplete-section-label">Recent</div>
          )}
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={idx === activeIdx}
              className={`autocomplete-item ${idx === activeIdx ? 'is-active' : ''}`}
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => {
                onSelect?.(item);
                setOpen(false);
              }}
            >
              <div className="autocomplete-item-main">
                <span className="autocomplete-item-title">
                  <HighlightMatch text={item.title} query={trimmed} />
                </span>
                {item.subtitle && (
                  <span className="autocomplete-item-sub">{item.subtitle}</span>
                )}
              </div>
              {item.right && <div style={{ flexShrink: 0 }}>{item.right}</div>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
