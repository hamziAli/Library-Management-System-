import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { Drawer } from '../Drawer/Drawer';
import { useStore } from '../../model/store';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { formatRelativeTimestamp } from '../../model/schema';

export function NotificationPanel({ open, onClose }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const role = state.auth?.role || 'librarian';

  const visible = state.notifications.filter(
    (n) => !n.audience || n.audience === role
  );

  return (
    <Drawer open={open} onClose={onClose} title="Notifications">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
            {visible.filter((n) => !n.read).length} unread
          </span>
          <Button
            size="sm"
            variant="ghost"
            icon={CheckCheck}
            onClick={() => dispatch({ type: 'MARK_NOTIFICATIONS_READ' })}
          >
            Mark all as read
          </Button>
        </div>

        {visible.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => {
              if (n.link) navigate(n.link);
              onClose();
            }}
            style={{
              textAlign: 'left',
              padding: 'var(--space-3)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: n.read ? 'var(--color-surface)' : 'var(--color-primary-50)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-2)', alignItems: 'center' }}>
              <Badge variant={n.severity || 'info'}>
                {n.severity === 'danger' ? 'Urgent' : n.severity === 'warning' ? 'Notice' : 'Info'}
              </Badge>
              <span className="subtle" style={{ fontSize: 'var(--text-xs)' }}>
                {formatRelativeTimestamp(n.at)}
              </span>
            </div>
            <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{n.title}</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              {n.body}
            </div>
          </button>
        ))}
      </div>
    </Drawer>
  );
}
