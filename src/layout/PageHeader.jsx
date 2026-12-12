import React from 'react';
import { HelpCircle } from 'lucide-react';
import { IconButton } from '../components/Button/Button';
import { Breadcrumbs } from '../components/Breadcrumbs/Breadcrumbs';

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
  onHelp,
  extra,
}) {
  return (
    <header style={{ marginBottom: 'var(--space-6)' }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div style={{ marginBottom: 'var(--space-2)' }}>
          <Breadcrumbs items={breadcrumbs} />
        </div>
      )}
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div style={{ minWidth: 0 }}>
          <h1 className="display-h1">{title}</h1>
          {subtitle && (
            <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
              {subtitle}
            </p>
          )}
          {extra && <div style={{ marginTop: 'var(--space-2)' }}>{extra}</div>}
        </div>
        <div className="page-header-actions">
          {onHelp && (
            <IconButton
              icon={HelpCircle}
              label="Help for this page"
              variant="secondary"
              shortcut="H"
              onClick={onHelp}
            />
          )}
          {actions}
        </div>
      </div>
    </header>
  );
}
