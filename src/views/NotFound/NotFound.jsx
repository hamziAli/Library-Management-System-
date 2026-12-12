// HCI: PAT-SAFE, NH9, HP-EMO, NH2
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Search } from 'lucide-react';
import { useStore } from '../../model/store';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';

export function NotFound() {
  const { state } = useStore();
  const navigate = useNavigate();
  const homePath = state.auth?.role === 'librarian' ? '/dashboard' : '/my-library';

  return (
    <div style={{ display: 'grid', placeItems: 'center', padding: 'var(--space-8) var(--space-4)' }}>
      <Card style={{ maxWidth: 500, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
        <svg viewBox="0 0 180 110" width="160" aria-hidden="true">
          <rect x="20" y="92" width="140" height="6" rx="3" fill="var(--color-border-strong)" />
          <g transform="rotate(14 95 65)">
            <rect x="82" y="34" width="22" height="58" rx="3" fill="var(--color-primary-100)" stroke="var(--color-primary-600)" strokeWidth="2" />
          </g>
          <text x="122" y="54" fontSize="22" fontWeight="700" fill="var(--color-text-muted)">?</text>
        </svg>

        <h1 className="display-h1">This page isn&apos;t on our shelves</h1>
        <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
          The link may be old, or the book or member was removed. Use one of the safe options below to get back.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', justifyContent: 'center' }}>
          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Go back
          </Button>
          <Button icon={Home} onClick={() => navigate(state.auth ? homePath : '/signin')}>
            {state.auth?.role === 'librarian' ? 'Go to dashboard' : 'Go to My Library'}
          </Button>
          {state.auth && (
            <Button variant="ghost" icon={Search} onClick={() => navigate('/catalogue')}>
              Search catalogue
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
