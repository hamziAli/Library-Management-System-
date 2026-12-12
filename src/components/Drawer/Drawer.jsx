import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { IconButton } from '../Button/Button';
import '../Modal/Modal.css';

export function Drawer({ open, onClose, title, children, blocking = true }) {
  const titleId = useId();
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => {
      const first = panelRef.current?.querySelector('button, [href], input, select, textarea');
      first?.focus();
    }, 10);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {blocking && (
        <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal={blocking || undefined}
        aria-labelledby={titleId}
        className="drawer-panel"
      >
        <div className="drawer-header">
          <h2 id={titleId} className="display-h2" style={{ fontSize: 'var(--text-lg)' }}>
            {title}
          </h2>
          <IconButton icon={X} label="Close panel" onClick={onClose} />
        </div>
        <div className="drawer-body">{children}</div>
      </aside>
    </>
  );
}
