import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  ArrowUpRight,
  Clock,
  Hourglass,
  Check,
  X,
} from 'lucide-react';
import './Badge.css';

const VARIANT_ICONS = {
  success: CheckCircle2,
  warning: Clock,
  danger: XCircle,
  info: ArrowUpRight,
  neutral: Info,
  hold: Hourglass,
  alert: AlertTriangle,
};

export function Badge({ children, variant = 'neutral', icon: CustomIcon, className = '' }) {
  const Icon = CustomIcon || VARIANT_ICONS[variant] || Info;
  const cssVariant = variant === 'hold' || variant === 'alert' ? 'warning' : variant;
  return (
    <span className={`badge badge-${cssVariant} ${className}`.trim()}>
      <Icon size={13} strokeWidth={2.25} aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

export function Chip({
  children,
  selected = false,
  onClick,
  onRemove,
  icon: Icon,
  className = '',
  ...props
}) {
  if (onRemove) {
    return (
      <span className={`chip is-selected ${className}`.trim()}>
        {Icon && <Icon size={14} aria-hidden="true" />}
        <span>{children}</span>
        <button
          type="button"
          className="chip-remove"
          onClick={onRemove}
          aria-label={`Remove ${typeof children === 'string' ? children : 'filter'}`}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`chip ${selected ? 'is-selected' : ''} ${className}`.trim()}
      {...props}
    >
      {selected ? (
        <Check size={14} strokeWidth={2.5} aria-hidden="true" />
      ) : (
        Icon && <Icon size={14} aria-hidden="true" />
      )}
      <span>{children}</span>
    </button>
  );
}
