import React from 'react';
import { Loader2 } from 'lucide-react';
import { useStore } from '../../model/store';
import './Button.css';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  disabledReason,
  shortcut,
  icon: Icon,
  iconRight: IconRight,
  type = 'button',
  className = '',
  title,
  ...props
}) {
  const { state } = useStore();
  const showHints = state?.settings?.shortcutHints ?? true;

  const computedTitle =
    (disabled && disabledReason) ||
    title ||
    (shortcut && showHints ? `${typeof children === 'string' ? children : ''} (${shortcut})`.trim() : undefined);

  return (
    <button
      type={type}
      disabled={disabled || loading}
      title={computedTitle}
      aria-busy={loading || undefined}
      className={`btn btn-${variant} btn-${size} ${fullWidth ? 'btn-full' : ''} ${className}`.trim()}
      {...props}
    >
      {loading ? (
        <Loader2 size={18} className="btn-spinner" aria-hidden="true" />
      ) : (
        Icon && <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{children}</span>
      {shortcut && showHints && !loading && (
        <kbd className="btn-shortcut" aria-hidden="true">
          {shortcut}
        </kbd>
      )}
      {!loading && IconRight && <IconRight size={18} strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'ghost',
  size = 'md',
  shortcut,
  className = '',
  ...props
}) {
  const { state } = useStore();
  const showHints = state?.settings?.shortcutHints ?? true;
  const titleText = shortcut && showHints ? `${label} (${shortcut})` : label;

  return (
    <button
      type="button"
      aria-label={label}
      title={titleText}
      className={`btn btn-${variant} btn-${size} btn-icon-only ${className}`.trim()}
      {...props}
    >
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
