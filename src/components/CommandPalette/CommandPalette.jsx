import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowUpRight,
  CornerDownLeft,
  BookOpen,
  Users,
  Plus,
  LayoutDashboard,
  Settings,
  HelpCircle,
  Zap,
  Library,
} from 'lucide-react';
import { useStore } from '../../model/store';
import { buildMaps, getBookAvailability } from '../../model/selectors';
import { parseSmartQuery } from '../../controller/smartQuery';
import { Badge } from '../Badge/Badge';
import '../Modal/Modal.css';

export function CommandPalette({ open, onClose }) {
  const { state } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);

  const isLibrarian = state.auth?.role === 'librarian';
  const { copiesByBook } = useMemo(() => buildMaps(state), [state]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    // 1. Smart intent card (e.g. "issue alchemist to hamza" or "return LN-00231-2")
    const parsed = parseSmartQuery(query);
    if (parsed.intent?.type === 'issue' && isLibrarian) {
      const matchedBook = state.books.find(
        (b) => !b.deletedAt && b.title.toLowerCase().includes(parsed.intent.bookTerm)
      );
      const matchedMember = state.members.find(
        (m) =>
          !m.deletedAt &&
          (`${m.firstName} ${m.lastName}`.toLowerCase().includes(parsed.intent.memberTerm) ||
            m.id.toLowerCase().includes(parsed.intent.memberTerm))
      );
      if (matchedBook || matchedMember) {
        list.push({
          id: 'smart-issue',
          group: 'Smart Assist',
          icon: Zap,
          title: `Issue "${matchedBook?.title || parsed.intent.bookTerm}" to ${
            matchedMember ? `${matchedMember.firstName} ${matchedMember.lastName}` : parsed.intent.memberTerm
          }`,
          subtitle: 'Jump to Confirm step in Issue wizard',
          shortcut: 'Enter',
          onSelect: () => {
            const params = new URLSearchParams();
            if (matchedMember) params.set('memberId', matchedMember.id);
            if (matchedBook) params.set('bookId', matchedBook.id);
            navigate(`/circulation/issue?${params.toString()}`);
          },
        });
      }
    } else if (parsed.intent?.type === 'return' && isLibrarian) {
      list.push({
        id: 'smart-return',
        group: 'Smart Assist',
        icon: CornerDownLeft,
        title: `Return ${parsed.intent.copyId}`,
        subtitle: 'Open Return books with this copy added',
        shortcut: 'Enter',
        onSelect: () => navigate(`/circulation/return?scan=${encodeURIComponent(parsed.intent.copyId)}`),
      });
    }

    // 2. Quick Actions
    const actions = isLibrarian
      ? [
          { id: 'act-issue', title: 'Issue a book', shortcut: 'I', icon: ArrowUpRight, to: '/circulation/issue' },
          { id: 'act-return', title: 'Return books', shortcut: 'R', icon: CornerDownLeft, to: '/circulation/return' },
          { id: 'act-add-book', title: 'Add a new book', shortcut: 'N', icon: Plus, to: '/books/new' },
          { id: 'act-dash', title: 'Go to Dashboard', shortcut: 'G D', icon: LayoutDashboard, to: '/dashboard' },
          { id: 'act-cat', title: 'Browse Catalogue', shortcut: 'G C', icon: BookOpen, to: '/catalogue' },
          { id: 'act-shelves', title: 'Explore 3D Virtual Shelves', icon: Library, to: '/shelves' },
          { id: 'act-mem', title: 'View Members', shortcut: 'G M', icon: Users, to: '/members' },
          { id: 'act-set', title: 'Settings & Accessibility', icon: Settings, to: '/settings' },
          { id: 'act-help', title: 'Help Center', shortcut: '?', icon: HelpCircle, to: '/help' },
        ]
      : [
          { id: 'act-my', title: 'Go to My Library', icon: LayoutDashboard, to: '/my-library' },
          { id: 'act-cat', title: 'Search Catalogue', shortcut: '/', icon: BookOpen, to: '/catalogue' },
          { id: 'act-shelves', title: 'Explore 3D Virtual Shelves', icon: Library, to: '/shelves' },
          { id: 'act-set', title: 'Settings & Accessibility', icon: Settings, to: '/settings' },
          { id: 'act-help', title: 'Help Center', shortcut: '?', icon: HelpCircle, to: '/help' },
        ];

    for (const a of actions) {
      if (!q || a.title.toLowerCase().includes(q)) {
        list.push({
          id: a.id,
          group: 'Actions',
          icon: a.icon,
          title: a.title,
          shortcut: a.shortcut,
          onSelect: () => navigate(a.to),
        });
      }
    }

    // 3. Matching Books (top 5)
    if (q.length >= 2) {
      let bookHits = 0;
      for (const b of state.books) {
        if (b.deletedAt) continue;
        if (
          b.title.toLowerCase().includes(q) ||
          b.authors.some((a) => a.toLowerCase().includes(q)) ||
          b.isbn.includes(q.replace(/-/g, ''))
        ) {
          const avail = getBookAvailability(b.id, copiesByBook, state.loans);
          list.push({
            id: `book-${b.id}`,
            group: 'Books',
            icon: BookOpen,
            title: b.title,
            subtitle: `${b.authors.join(', ')} · Shelf ${b.shelf}`,
            badge:
              avail.available > 0 ? (
                <Badge variant="success">{avail.available} available</Badge>
              ) : (
                <Badge variant="info">On loan</Badge>
              ),
            onSelect: () => navigate(`/books/${b.id}`),
          });
          bookHits += 1;
          if (bookHits >= 5) break;
        }
      }

      // 4. Matching Members (librarian only, top 4)
      if (isLibrarian) {
        let memHits = 0;
        for (const m of state.members) {
          if (m.deletedAt) continue;
          const full = `${m.firstName} ${m.lastName}`;
          if (full.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)) {
            list.push({
              id: `mem-${m.id}`,
              group: 'Members',
              icon: Users,
              title: full,
              subtitle: `${m.id} · ${m.programme || m.type}`,
              onSelect: () => navigate(`/members/${m.id}`),
            });
            memHits += 1;
            if (memHits >= 4) break;
          }
        }
      }
    }

    if (q.length >= 2 && list.length === 0) {
      list.push({
        id: 'search-cat',
        group: 'Catalogue',
        icon: Search,
        title: `Search catalogue for "${query}"`,
        onSelect: () => navigate(`/catalogue?q=${encodeURIComponent(query)}`),
      });
    }

    return list;
  }, [query, isLibrarian, state.books, state.members, state.loans, copiesByBook, navigate]);

  useEffect(() => {
    setActiveIdx(0);
  }, [items.length]);

  if (!open) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && items[activeIdx]) {
      e.preventDefault();
      items[activeIdx].onSelect();
      onClose();
    }
  };

  let lastGroup = '';

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="modal-panel"
        style={{ maxWidth: 580, padding: 0, gap: 0, overflow: 'hidden' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            padding: 'var(--space-3) var(--space-4)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <Search size={20} className="muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Search commands, books, or members"
            placeholder={
              isLibrarian
                ? 'Type a command, book, member, or "issue alchemist to hamza"…'
                : 'Type a command or search books…'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 'var(--text-md)',
              minHeight: 40,
            }}
          />
          <kbd
            style={{
              fontSize: 'var(--text-xs)',
              padding: '2px 6px',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-text-muted)',
            }}
          >
            Esc
          </kbd>
        </div>

        <div style={{ maxHeight: 380, overflowY: 'auto', padding: 'var(--space-2)' }} role="listbox">
          {items.map((item, idx) => {
            const Icon = item.icon;
            const showGroup = item.group !== lastGroup;
            lastGroup = item.group;
            return (
              <React.Fragment key={item.id}>
                {showGroup && (
                  <div
                    style={{
                      padding: 'var(--space-2) var(--space-3) var(--space-1)',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 600,
                      color: 'var(--color-text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {item.group}
                  </div>
                )}
                <button
                  type="button"
                  role="option"
                  aria-selected={idx === activeIdx}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    item.onSelect();
                    onClose();
                  }}
                  style={{
                    width: '100%',
                    minHeight: 'var(--target-min)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                    padding: 'var(--space-2) var(--space-3)',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    background: idx === activeIdx ? 'var(--color-primary-50)' : 'transparent',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', minWidth: 0 }}>
                    <Icon size={18} style={{ color: 'var(--color-primary-600)', flexShrink: 0 }} aria-hidden="true" />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>{item.title}</div>
                      {item.subtitle && (
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    {item.badge}
                    {item.shortcut && (
                      <kbd
                        style={{
                          fontSize: 'var(--text-xs)',
                          padding: '2px 7px',
                          background: 'var(--color-surface-2)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {item.shortcut}
                      </kbd>
                    )}
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </div>

        <div
          style={{
            padding: 'var(--space-2) var(--space-4)',
            background: 'var(--color-surface-2)',
            borderTop: '1px solid var(--color-border)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>↑↓ to move · Enter to open · Esc to close</span>
          <span>Ctrl/⌘ + K</span>
        </div>
      </div>
    </div>
  );
}
