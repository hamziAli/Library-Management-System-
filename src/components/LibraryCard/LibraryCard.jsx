import React from 'react';
import { POLICY } from '../../config/policy';
import { getInitials, formatCurrency } from '../../model/schema';
import { Badge } from '../Badge/Badge';

export function LibraryCard({ member, stats, compact = false }) {
  if (!member) return null;
  const policy = POLICY.memberTypes[member.type] || POLICY.memberTypes.student;
  const maxLoans = policy.maxLoans;
  const activeCount = stats?.activeCount ?? 0;
  const overdueCount = stats?.overdueCount ?? 0;
  const totalFine = stats?.totalFine ?? 0;

  return (
    <div
      style={{
        background: 'var(--color-primary-50)',
        border: '1.5px solid var(--color-primary-600)',
        borderRadius: 'var(--radius-lg)',
        padding: compact ? 'var(--space-3)' : 'var(--space-4)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--color-primary-700)', textTransform: 'uppercase' }}>
          Library Card
        </span>
        <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-primary-700)' }}>
          {member.id}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <div
          aria-hidden="true"
          style={{
            width: 44,
            height: 44,
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-primary-600)',
            color: 'var(--color-on-primary)',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 600,
            fontSize: 'var(--text-sm)',
            flexShrink: 0,
          }}
        >
          {getInitials(member.firstName, member.lastName)}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 'var(--text-md)', color: 'var(--color-text)' }}>
            {member.firstName} {member.lastName}
          </div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            {policy.label} · {member.programme || member.email}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
        <Badge variant={activeCount >= maxLoans ? 'warning' : 'info'}>
          {activeCount} of {maxLoans} loans used
        </Badge>
        {overdueCount > 0 ? (
          <Badge variant="danger">{overdueCount} overdue</Badge>
        ) : totalFine > 0 ? (
          <Badge variant="warning">{formatCurrency(totalFine)} fine</Badge>
        ) : (
          <Badge variant="success">No fines</Badge>
        )}
      </div>
    </div>
  );
}
