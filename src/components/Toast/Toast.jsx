import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useToast } from '../../controller/useToast';
import './Toast.css';

const ICONS = {
  success: { Icon: CheckCircle2, color: 'var(--color-success-600)' },
  info: { Icon: Info, color: 'var(--color-info-600)' },
  warning: { Icon: AlertTriangle, color: 'var(--color-warning-600)' },
  error: { Icon: XCircle, color: 'var(--color-danger-600)' },
};

function ToastItem({ toast, onDismiss, onUndo }) {
  const timerRef = useRef(null);
  const { Icon, color } = ICONS[toast.type] || ICONS.info;

  const startTimer = () => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onDismiss(toast.id), toast.duration);
  };

  useEffect(() => {
    startTimer();
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast.id]);

  return (
    <div
      className={`toast toast-${toast.type}`}
      onMouseEnter={() => clearTimeout(timerRef.current)}
      onMouseLeave={startTimer}
      role="status"
    >
      <Icon size={20} style={{ color, flexShrink: 0 }} aria-hidden="true" />
      <span className="toast-msg">{toast.title}</span>
      {toast.undoId && (
        <button type="button" className="toast-action" onClick={() => onUndo(toast)}>
          Undo
        </button>
      )}
      {toast.action && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            toast.action.onClick?.();
            onDismiss(toast.id);
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        style={{
          border: 'none',
          background: 'transparent',
          color: 'var(--color-text-muted)',
          padding: 4,
          display: 'inline-flex',
        }}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismiss, handleUndo } = useToast();

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={dismiss} onUndo={handleUndo} />
      ))}
    </div>
  );
}
