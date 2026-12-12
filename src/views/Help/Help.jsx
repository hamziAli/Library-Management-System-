// HCI: US-QR, US-TASK, US-FULL, US-TUT, NH10
import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Play, Printer, ThumbsUp, ThumbsDown, ArrowLeft } from 'lucide-react';
import { HELP_ARTICLES } from '../../config/helpArticles';
import { SHORTCUTS } from '../../config/shortcuts';
import { PageHeader } from '../../layout/PageHeader';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';

export function Help({ openTour }) {
  const { articleId } = useParams();
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState({});

  const selectedArticle = articleId
    ? HELP_ARTICLES.find((a) => a.id === articleId)
    : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_ARTICLES;
    return HELP_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.keywords.some((k) => k.includes(q))
    );
  }, [query]);

  if (selectedArticle) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        <PageHeader
          title={selectedArticle.title}
          subtitle={selectedArticle.summary}
          breadcrumbs={[
            { label: 'Help', to: '/help' },
            { label: selectedArticle.title },
          ]}
          actions={
            <Link to="/help" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" icon={ArrowLeft}>
                All topics
              </Button>
            </Link>
          }
        />

        <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: 760 }}>
          <div>
            <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
              Step-by-step instructions
            </h2>
            <ol style={{ paddingLeft: 'var(--space-5)', listStyle: 'decimal', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {selectedArticle.steps.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ol>
          </div>

          {selectedArticle.example && (
            <div style={{ padding: 'var(--space-3)', background: 'var(--color-primary-50)', borderLeft: '3px solid var(--color-primary-600)', borderRadius: 'var(--radius-sm)' }}>
              <strong>Example / shortcut:</strong> {selectedArticle.example}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
            <span className="muted" style={{ fontSize: 'var(--text-sm)' }}>Was this helpful?</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                size="sm"
                variant={feedback[selectedArticle.id] === 'up' ? 'primary' : 'secondary'}
                icon={ThumbsUp}
                onClick={() => setFeedback((f) => ({ ...f, [selectedArticle.id]: 'up' }))}
              >
                Yes
              </Button>
              <Button
                size="sm"
                variant={feedback[selectedArticle.id] === 'down' ? 'primary' : 'secondary'}
                icon={ThumbsDown}
                onClick={() => setFeedback((f) => ({ ...f, [selectedArticle.id]: 'down' }))}
              >
                No
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <PageHeader
        title="Help Center"
        subtitle="Task guides, circulation rules, and keyboard quick-reference."
        actions={
          <>
            <Button variant="secondary" icon={Printer} onClick={() => window.print()}>
              Print guide
            </Button>
            {openTour && (
              <Button icon={Play} onClick={openTour}>
                Take the tour
              </Button>
            )}
          </>
        }
      />

      <div style={{ position: 'relative', maxWidth: 560 }}>
        <Search
          size={18}
          aria-hidden="true"
          style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
        />
        <input
          type="search"
          aria-label="Search help topics"
          placeholder='How do I… (e.g. "renew", "fine", "reserve")'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: '100%',
            minHeight: 'var(--target-min)',
            padding: '0 14px 0 42px',
            border: '1.5px solid var(--color-border-strong)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-surface)',
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--space-4)' }}>
        {filtered.map((art) => (
          <Card key={art.id} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <Badge variant="neutral">{art.category}</Badge>
                {art.shortcut && <kbd style={{ fontSize: 11, padding: '2px 6px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 4 }}>{art.shortcut}</kbd>}
              </div>
              <Link to={`/help/${art.id}`} style={{ fontWeight: 600, fontSize: 'var(--text-md)' }}>
                {art.title}
              </Link>
              <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                {art.summary}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="display-h2" style={{ marginBottom: 'var(--space-3)' }}>
          Keyboard shortcuts quick reference
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--space-2) var(--space-6)' }}>
          {SHORTCUTS.map((s) => (
            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--color-border)', fontSize: 'var(--text-sm)' }}>
              <span>{s.label}</span>
              <span style={{ display: 'inline-flex', gap: 4 }}>
                {s.keys.map((k) => (
                  <kbd key={k} style={{ padding: '2px 6px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border-strong)', borderRadius: 4, fontSize: 12 }}>
                    {k}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
