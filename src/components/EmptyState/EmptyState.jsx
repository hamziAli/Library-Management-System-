import React from 'react';
import { BookOpen } from 'lucide-react';

export function EmptyState({ icon: Icon = BookOpen, title, description, actions }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        padding: 'var(--space-10) var(--space-6)',
        backgroundColor: 'var(--color-surface)',
        border: '1px dashed var(--color-border-strong)',
        borderRadius: 'var(--radius-lg)',
        gap: 'var(--space-3)',
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--color-primary-50)',
          color: 'var(--color-primary-600)',
          display: 'grid',
          placeItems: 'center',
        }}
        aria-hidden="true"
      >
        <Icon size={26} strokeWidth={1.75} />
      </div>
      <h3 className="display-h2" style={{ fontSize: 'var(--text-lg)' }}>
        {title}
      </h3>
      {description && (
        <p className="muted" style={{ maxWidth: 440, fontSize: 'var(--text-sm)' }}>
          {description}
        </p>
      )}
      {actions && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginTop: 'var(--space-2)', justifyContent: 'center' }}>
          {actions}
        </div>
      )}
    </div>
  );
}

export function Skeleton({ width = '100%', height = 20, radius = 'var(--radius-md)' }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: 'var(--color-surface-2)',
        border: '1px solid var(--color-border)',
      }}
    />
  );
}
