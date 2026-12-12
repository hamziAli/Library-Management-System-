// HCI: PD-MET, PD-DM, HP-RR, NH1, NH2, NH6, SH2, DF-SUB, HP-FITTS
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BookmarkCheck,
  ExternalLink,
  MapPin,
  MousePointerClick,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStore } from '../../model/store';
import { buildMaps, getBookAvailability } from '../../model/selectors';
import { canReserve } from '../../model/rules';
import { CATEGORIES } from '../../config/categories';
import { CURATED_COVERS } from '../../config/curatedCovers';
import { COPY } from '../../config/microcopy';
import { useToast } from '../../controller/useToast';
import { PageHeader } from '../../layout/PageHeader';
import { Bookshelf } from '../../components/Bookshelf/Bookshelf';
import { BookCover } from '../../components/BookCover/BookCover';
import { Badge, Chip } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { EmptyState } from '../../components/EmptyState/EmptyState';

// Distinct spine thicknesses & rich cloth palette for the virtual shelves
function getBookThickness(book) {
  const pages = book.pages || 300;
  return Math.max(30, Math.min(54, Math.round(26 + pages / 24)));
}

const SHELF_AISLES = [
  {
    key: 'fiction',
    title: 'Aisle 1 · Fiction & Classics',
    location: 'Floor 1 · Shelves C & F',
    categories: ['fiction'],
  },
  {
    key: 'computing_business',
    title: 'Aisle 2 · Computing, HCI & Business',
    location: 'Floor 1 · Shelves D & B',
    categories: ['computing', 'business'],
  },
  {
    key: 'science_history',
    title: 'Aisle 3 · Science, History & Self-help',
    location: 'Floor 2 · Shelves E, H & S',
    categories: ['science', 'history', 'selfhelp'],
  },
  {
    key: 'urdu_islamic',
    title: 'Aisle 4 · Urdu Literature & Islamic Studies',
    location: 'Floor 2 · Shelves U & R',
    categories: ['urdu', 'islamic'],
  },
];

export function VirtualShelves({ openHelp }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const isLibrarian = state.auth?.role === 'librarian';
  const currentMember = !isLibrarian
    ? state.members.find((m) => m.id === state.auth?.id)
    : null;

  const { booksMap, copiesByBook } = useMemo(() => buildMaps(state), [state]);

  const [selectedAisle, setSelectedAisle] = useState('all');
  const [query, setQuery] = useState('');
  const [openBookId, setOpenBookId] = useState('B-00231');
  const [hoveredBookId, setHoveredBookId] = useState(null);
  const [hoverPull, setHoverPull] = useState(false);
  const [shelfSound, setShelfSound] = useState(true);

  const visibleAisles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SHELF_AISLES.filter((aisle) => selectedAisle === 'all' || aisle.key === selectedAisle)
      .map((aisle) => {
        const aisleBooks = state.books
          .filter((b) => !b.deletedAt && aisle.categories.includes(b.category))
          .filter((b) => {
            if (!q) return true;
            return (
              b.title.toLowerCase().includes(q) ||
              b.authors.some((a) => a.toLowerCase().includes(q)) ||
              b.shelf.toLowerCase().includes(q)
            );
          })
          // Prioritize curated real-cover titles first, max 14 per shelf row for clean 3D rendering
          .slice(0, 14)
          .map((b) => {
            const cat = CATEGORIES[b.category] || CATEGORIES.fiction;
            const artCover = `/covers/art/${cat.key}-1.svg`;
            return {
              id: b.id,
              title: b.title,
              author: b.authors[0],
              color: cat.gradient[0],
              coverImage: b.coverImage || CURATED_COVERS[b.id] || artCover,
              thickness: getBookThickness(b),
            };
          });
        return { ...aisle, shelfBooks: aisleBooks };
      })
      .filter((aisle) => aisle.shelfBooks.length > 0);
  }, [state.books, selectedAisle, query]);

  const inspectedId = hoveredBookId || openBookId;
  const inspectedBook = inspectedId ? booksMap[inspectedId] : null;
  const inspectedAvail = inspectedBook
    ? getBookAvailability(inspectedBook.id, copiesByBook, state.loans)
    : null;
  const firstAvailCopy = inspectedAvail?.copies.find((c) => c.status === 'available');

  const handleMemberReserve = (book) => {
    if (!currentMember) return;
    const check = canReserve(currentMember, book, state.copies, state.loans, state.reservations);
    if (!check.ok) {
      showToast({ title: check.reason, type: 'warning' });
      return;
    }
    dispatch({ type: 'RESERVE_BOOK', payload: { bookId: book.id, memberId: currentMember.id } });
    const queuePos =
      state.reservations.filter((r) => r.bookId === book.id && r.status === 'waiting').length + 1;
    showToast({
      title: COPY.reserveSuccess(book.title, queuePos),
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <PageHeader
        title="Virtual Library Shelves"
        subtitle="Move your cursor along the spines to inspect titles, or pull a book out in 3D to view its cover and borrow."
        onHelp={() => openHelp?.('search-tips')}
        actions={
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Button
              size="sm"
              variant={hoverPull ? 'primary' : 'secondary'}
              icon={MousePointerClick}
              onClick={() => setHoverPull((v) => !v)}
              title="Automatically pull books out when your cursor moves over a spine"
            >
              {hoverPull ? 'Cursor auto-pull: On' : 'Click to pull'}
            </Button>
            <Button
              size="sm"
              variant={shelfSound ? 'secondary' : 'ghost'}
              icon={shelfSound ? Volume2 : VolumeX}
              onClick={() => setShelfSound((v) => !v)}
              aria-pressed={shelfSound}
            >
              {shelfSound ? 'Shelf sound: On' : 'Sound: Off'}
            </Button>
          </div>
        }
      />

      {/* Search & Aisle Filter Pills */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <div style={{ position: 'relative', maxWidth: 480 }}>
          <Search
            size={18}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="search"
            data-global-search="true"
            aria-label="Filter virtual shelves by title, author, or shelf code"
            placeholder="Find a book on the shelves (e.g. Dune, Tolkien, C-07)…"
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <Chip selected={selectedAisle === 'all'} onClick={() => setSelectedAisle('all')}>
            All aisles
          </Chip>
          {SHELF_AISLES.map((a) => (
            <Chip
              key={a.key}
              selected={selectedAisle === a.key}
              onClick={() => setSelectedAisle(a.key)}
            >
              {a.title}
            </Chip>
          ))}
        </div>
      </div>

      {/* Live Selected / Hovered Book Inspector Bar */}
      {inspectedBook && inspectedAvail && (
        <Card
          style={{
            borderColor: 'var(--color-primary-600)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', minWidth: 260, flex: 1 }}>
            <BookCover book={inspectedBook} size="sm" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                  {inspectedBook.title}
                </span>
                <Badge variant={inspectedAvail.available > 0 ? 'success' : 'info'}>
                  {inspectedAvail.available > 0
                    ? `${inspectedAvail.available} of ${inspectedAvail.total} available`
                    : 'All on loan'}
                </Badge>
              </div>
              <div className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 2 }}>
                {inspectedBook.authors.join(', ')} ·{' '}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <MapPin size={13} aria-hidden="true" />
                  Shelf {inspectedBook.shelf}, Floor {inspectedBook.floor}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Button
              size="sm"
              variant="secondary"
              icon={ExternalLink}
              onClick={() => navigate(`/books/${inspectedBook.id}`)}
            >
              Full details
            </Button>
            {isLibrarian ? (
              <Button
                size="sm"
                icon={ArrowUpRight}
                disabled={!firstAvailCopy}
                disabledReason="All copies are currently on loan or on hold."
                onClick={() =>
                  navigate(`/circulation/issue?copyId=${firstAvailCopy.id}&bookId=${inspectedBook.id}`)
                }
              >
                Issue book
              </Button>
            ) : inspectedAvail.available === 0 ? (
              <Button
                size="sm"
                icon={BookmarkCheck}
                onClick={() => handleMemberReserve(inspectedBook)}
              >
                Reserve
              </Button>
            ) : null}
          </div>
        </Card>
      )}

      {/* 3D Interactive Bookcases */}
      {visibleAisles.length === 0 ? (
        <EmptyState
          title="No books match on these shelves"
          description="Try clearing your search filter or switching to All aisles."
          actions={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery('');
                setSelectedAisle('all');
              }}
            >
              Show all shelves
            </Button>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {visibleAisles.map((aisle) => (
            <section key={aisle.key} className="virtual-shelf-case virtual-shelf-lamp" aria-label={aisle.title}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 'var(--space-2)',
                }}
              >
                <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)' }}>
                  {aisle.title}
                </h2>
                <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                  {aisle.location} · Use cursor, drag, or ← → arrow keys
                </span>
              </div>

              <Bookshelf
                books={aisle.shelfBooks}
                value={aisle.shelfBooks.some((b) => b.id === openBookId) ? openBookId : null}
                onValueChange={(id) => setOpenBookId(id)}
                onHoverChange={(id) => setHoveredBookId(id)}
                hoverPull={hoverPull}
                sound={shelfSound}
                height={270}
                ariaLabel={aisle.title}
              />

              <div className="virtual-shelf-plank" aria-hidden="true" />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
