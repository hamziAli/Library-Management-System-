import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ThumbsUp, ThumbsDown, ExternalLink } from 'lucide-react';
import { Drawer } from '../Drawer/Drawer';
import { HELP_ARTICLES } from '../../config/helpArticles';
import { Button } from '../Button/Button';

export function HelpDrawer({ open, articleId, onClose, onSelectArticle }) {
  const [feedback, setFeedback] = useState({});
  const article = HELP_ARTICLES.find((a) => a.id === articleId) || HELP_ARTICLES[0];

  return (
    <Drawer open={open} onClose={onClose} title={article.title} blocking={false}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
          {article.summary}
        </p>

        <div>
          <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
            Steps
          </h3>
          <ol style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', paddingLeft: 'var(--space-4)', listStyle: 'decimal' }}>
            {article.steps.map((step, i) => (
              <li key={i} style={{ fontSize: 'var(--text-sm)' }}>
                {step}
              </li>
            ))}
          </ol>
        </div>

        {article.example && (
          <div
            style={{
              padding: 'var(--space-3)',
              background: 'var(--color-primary-50)',
              borderLeft: '3px solid var(--color-primary-600)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 'var(--text-sm)',
            }}
          >
            <strong>Tip:</strong> {article.example}
          </div>
        )}

        {article.related?.length > 0 && (
          <div>
            <h3 style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 'var(--space-2)' }}>
              Related articles
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {article.related.map((relId) => {
                const rel = HELP_ARTICLES.find((a) => a.id === relId);
                if (!rel) return null;
                return (
                  <Button
                    key={relId}
                    variant="secondary"
                    size="sm"
                    onClick={() => onSelectArticle?.(relId)}
                  >
                    {rel.title}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: 'var(--space-3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 'var(--space-2)',
          }}
        >
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Was this helpful?
          </span>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <Button
              size="sm"
              variant={feedback[article.id] === 'up' ? 'primary' : 'ghost'}
              icon={ThumbsUp}
              onClick={() => setFeedback((f) => ({ ...f, [article.id]: 'up' }))}
            >
              Yes
            </Button>
            <Button
              size="sm"
              variant={feedback[article.id] === 'down' ? 'primary' : 'ghost'}
              icon={ThumbsDown}
              onClick={() => setFeedback((f) => ({ ...f, [article.id]: 'down' }))}
            >
              No
            </Button>
          </div>
        </div>

        <Link
          to={`/help/${article.id}`}
          onClick={onClose}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)' }}
        >
          <span>Open full Help Center</span>
          <ExternalLink size={14} aria-hidden="true" />
        </Link>
      </div>
    </Drawer>
  );
}
