// HCI: NH6, HP-RR, NH1, NH2, PD-MET, DF-SUB, NH7, IM-ERR, NH9, CM-MM, HP-GESTALT, PD-DM
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  List,
  Plus,
  MapPin,
  X,
  SlidersHorizontal,
  Library,
} from 'lucide-react';
import { useStore } from '../../model/store';
import { buildMaps, getBookAvailability } from '../../model/selectors';
import { canReserve } from '../../model/rules';
import { CATEGORIES, CATEGORY_LIST } from '../../config/categories';
import { COPY } from '../../config/microcopy';
import { parseSmartQuery, findDidYouMean } from '../../controller/smartQuery';
import { useToast } from '../../controller/useToast';
import { PageHeader } from '../../layout/PageHeader';
import { BookCover } from '../../components/BookCover/BookCover';
import { Badge, Chip } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { DataTable } from '../../components/DataTable/DataTable';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Drawer } from '../../components/Drawer/Drawer';

const PAGE_SIZE = 24;

export function Catalogue({ openHelp }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const isLibrarian = state.auth?.role === 'librarian';
  const viewMode = state.settings.catalogueView || 'grid';

  const urlQuery = searchParams.get('q') || '';
  const urlCat = searchParams.get('cat') || '';
  const urlAvail = searchParams.get('avail') || '';
  const urlLang = searchParams.get('lang') || '';
  const urlSort = searchParams.get('sort') || 'relevance';

  const [inputVal, setInputVal] = useState(urlQuery);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Keep input in sync when navigating via Back/Forward or links
  useEffect(() => {
    setInputVal(urlQuery);
  }, [urlQuery]);

  // Debounce 150ms into URL state
  useEffect(() => {
    const id = setTimeout(() => {
      if (inputVal !== urlQuery) {
        const next = new URLSearchParams(searchParams);
        if (inputVal.trim()) next.set('q', inputVal);
        else next.delete('q');
        setSearchParams(next, { replace: true });
        setLimit(PAGE_SIZE);
      }
    }, 150);
    return () => clearTimeout(id);
  }, [inputVal, urlQuery, searchParams, setSearchParams]);

  // Keyboard N to add book (catalogue page shortcut)
  useEffect(() => {
    if (!isLibrarian || !(state.settings.shortcutsEnabled ?? true)) return undefined;
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        navigate('/books/new');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLibrarian, state.settings.shortcutsEnabled, navigate]);

  const { copiesByBook } = useMemo(() => buildMaps(state), [state]);

  const parsed = useMemo(() => parseSmartQuery(urlQuery), [urlQuery]);

  const activeCategory = urlCat || parsed.filters.category || '';
  const activeAvail = urlAvail || parsed.filters.availability || '';
  const activeLang = urlLang || parsed.filters.language || '';
  const activeAuthor = parsed.filters.author || '';
  const activeYearAfter = parsed.filters.yearAfter || null;
  const activeYearBefore = parsed.filters.yearBefore || null;
  const textSearch = parsed.textQuery.toLowerCase();

  // Compute loan counts once for "Most borrowed" sort
  const loanCountByBook = useMemo(() => {
    const map = {};
    for (const l of state.loans) {
      map[l.bookId] = (map[l.bookId] || 0) + 1;
    }
    return map;
  }, [state.loans]);

  const filteredBooks = useMemo(() => {
    const list = [];
    for (const b of state.books) {
      if (b.deletedAt) continue;
      if (activeCategory && b.category !== activeCategory) continue;
      if (activeLang && b.language !== activeLang) continue;
      if (activeAuthor && !b.authors.some((a) => a.toLowerCase().includes(activeAuthor))) continue;
      if (activeYearAfter && (!b.year || b.year <= activeYearAfter)) continue;
      if (activeYearBefore && (!b.year || b.year >= activeYearBefore)) continue;

      const avail = getBookAvailability(b.id, copiesByBook, state.loans);
      if (activeAvail === 'available' && avail.available === 0) continue;
      if (activeAvail === 'on_loan' && avail.available > 0) continue;

      if (textSearch) {
        const hay = `${b.title} ${b.authors.join(' ')} ${b.isbn} ${b.shelf}`.toLowerCase();
        if (!hay.includes(textSearch)) continue;
      }

      list.push({ book: b, avail });
    }

    if (urlSort === 'title') {
      list.sort((a, b) => a.book.title.localeCompare(b.book.title));
    } else if (urlSort === 'newest') {
      list.sort((a, b) => (b.book.year || 0) - (a.book.year || 0));
    } else if (urlSort === 'popular') {
      list.sort((a, b) => (loanCountByBook[b.book.id] || 0) - (loanCountByBook[a.book.id] || 0));
    }
    return list;
  }, [
    state.books,
    state.loans,
    copiesByBook,
    activeCategory,
    activeLang,
    activeAuthor,
    activeYearAfter,
    activeYearBefore,
    activeAvail,
    textSearch,
    urlSort,
    loanCountByBook,
  ]);

  const didYouMean = useMemo(() => {
    if (filteredBooks.length > 0 || !urlQuery.trim()) return null;
    return findDidYouMean(urlQuery, state.books);
  }, [filteredBooks.length, urlQuery, state.books]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    setSearchParams(next);
    setLimit(PAGE_SIZE);
  };

  const clearAllFilters = () => {
    setInputVal('');
    setSearchParams({});
    setLimit(PAGE_SIZE);
  };

  const activeMember = !isLibrarian
    ? state.members.find((m) => m.id === state.auth?.id)
    : null;

  const handleMemberReserve = (book) => {
    if (!activeMember) return;
    const check = canReserve(activeMember, book, state.copies, state.loans, state.reservations);
    if (!check.ok) {
      showToast({ title: check.reason, type: 'warning' });
      return;
    }
    dispatch({
      type: 'RESERVE_BOOK',
      payload: { bookId: book.id, memberId: activeMember.id },
    });
    const queueCount =
      state.reservations.filter((r) => r.bookId === book.id && r.status === 'waiting').length + 1;
    showToast({
      title: COPY.reserveSuccess(book.title, queueCount),
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });
  };

  // Chips to display (smart parsed + explicit dropdown filters)
  const filterChips = [];
  if (activeCategory) {
    filterChips.push({
      key: 'cat',
      label: `Category: ${CATEGORIES[activeCategory]?.label || activeCategory}`,
      onRemove: () => {
        updateParam('cat', '');
        if (parsed.filters.category) {
          setInputVal(parsed.textQuery);
        }
      },
    });
  }
  if (activeAvail) {
    filterChips.push({
      key: 'avail',
      label: `Status: ${activeAvail === 'available' ? 'Available' : 'On loan'}`,
      onRemove: () => {
        updateParam('avail', '');
        if (parsed.filters.availability) setInputVal(parsed.textQuery);
      },
    });
  }
  if (activeLang) {
    filterChips.push({
      key: 'lang',
      label: `Language: ${activeLang === 'ur' ? 'Urdu' : 'English'}`,
      onRemove: () => updateParam('lang', ''),
    });
  }
  if (activeAuthor) {
    filterChips.push({
      key: 'author',
      label: `Author: ${activeAuthor}`,
      onRemove: () => setInputVal(urlQuery.replace(/\bby\s+[a-z.\s]+/i, '').trim()),
    });
  }
  if (activeYearAfter) {
    filterChips.push({
      key: 'yearAfter',
      label: `After ${activeYearAfter}`,
      onRemove: () => setInputVal(urlQuery.replace(/\bafter\s+\d{4}/i, '').trim()),
    });
  }

  const visibleSlice = filteredBooks.slice(0, limit);

  const FilterControls = (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', alignItems: 'center' }}>
      <select
        aria-label="Filter by category"
        value={activeCategory}
        onChange={(e) => updateParam('cat', e.target.value)}
        style={{
          minHeight: 40,
          padding: '0 12px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border-strong)',
          background: 'var(--color-surface)',
          fontSize: 'var(--text-sm)',
        }}
      >
        <option value="">All categories</option>
        {CATEGORY_LIST.map((c) => (
          <option key={c.key} value={c.key}>
            {c.label}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by availability"
        value={activeAvail}
        onChange={(e) => updateParam('avail', e.target.value)}
        style={{
          minHeight: 40,
          padding: '0 12px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border-strong)',
          background: 'var(--color-surface)',
          fontSize: 'var(--text-sm)',
        }}
      >
        <option value="">Any availability</option>
        <option value="available">Available on shelf</option>
        <option value="on_loan">All on loan</option>
      </select>

      <select
        aria-label="Filter by language"
        value={activeLang}
        onChange={(e) => updateParam('lang', e.target.value)}
        style={{
          minHeight: 40,
          padding: '0 12px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border-strong)',
          background: 'var(--color-surface)',
          fontSize: 'var(--text-sm)',
        }}
      >
        <option value="">All languages</option>
        <option value="en">English</option>
        <option value="ur">Urdu</option>
      </select>

      <select
        aria-label="Sort books"
        value={urlSort}
        onChange={(e) => updateParam('sort', e.target.value)}
        style={{
          minHeight: 40,
          padding: '0 12px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border-strong)',
          background: 'var(--color-surface)',
          fontSize: 'var(--text-sm)',
          marginLeft: 'auto',
        }}
      >
        <option value="relevance">Sort: Relevance</option>
        <option value="title">Sort: Title A–Z</option>
        <option value="newest">Sort: Newest year</option>
        <option value="popular">Sort: Most borrowed</option>
      </select>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <PageHeader
        title="Catalogue"
        subtitle={`${state.books.filter((b) => !b.deletedAt).length.toLocaleString()} books in 8 categories`}
        onHelp={() => openHelp?.('search-tips')}
        actions={
          isLibrarian && (
            <Button icon={Plus} shortcut="N" onClick={() => navigate('/books/new')}>
              Add book
            </Button>
          )
        }
      />

      {/* Search & View Toggle */}
      <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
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
            aria-label="Search books by title, author, ISBN, or Smart Search phrase"
            placeholder='Try "available fantasy by tolkien", "urdu novels", or title…'
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            style={{
              width: '100%',
              minHeight: 'var(--target-min)',
              padding: '0 40px 0 42px',
              border: '1.5px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-surface)',
            }}
          />
          {inputVal && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setInputVal('')}
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                border: 'none',
                background: 'transparent',
                padding: 6,
                color: 'var(--color-text-muted)',
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <Button
          variant="secondary"
          icon={SlidersHorizontal}
          className="mobile-only"
          onClick={() => setMobileFiltersOpen(true)}
        >
          Filters
        </Button>

        <div
          role="group"
          aria-label="Catalogue layout"
          style={{
            display: 'inline-flex',
            border: '1px solid var(--color-border-strong)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            background: 'var(--color-surface)',
          }}
        >
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            onClick={() => dispatch({ type: 'UPDATE_SETTINGS', patch: { catalogueView: 'grid' } })}
            style={{
              minWidth: 44,
              minHeight: 44,
              border: 'none',
              background: viewMode === 'grid' ? 'var(--color-primary-100)' : 'transparent',
              color: viewMode === 'grid' ? 'var(--color-primary-700)' : 'var(--color-text-muted)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <LayoutGrid size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
            onClick={() => dispatch({ type: 'UPDATE_SETTINGS', patch: { catalogueView: 'list' } })}
            style={{
              minWidth: 44,
              minHeight: 44,
              border: 'none',
              borderLeft: '1px solid var(--color-border)',
              background: viewMode === 'list' ? 'var(--color-primary-100)' : 'transparent',
              color: viewMode === 'list' ? 'var(--color-primary-700)' : 'var(--color-text-muted)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <List size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Open 3D Virtual Shelves"
            title="Open 3D Virtual Shelves"
            onClick={() => navigate('/shelves')}
            style={{
              minHeight: 44,
              padding: '0 12px',
              border: 'none',
              borderLeft: '1px solid var(--color-border)',
              background: 'transparent',
              color: 'var(--color-text)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
            }}
          >
            <Library size={16} aria-hidden="true" />
            <span>3D Shelves</span>
          </button>
        </div>
      </div>

      {/* Desktop Filter Row */}
      <div className="desktop-filters">{FilterControls}</div>
      <style>{`@media (max-width: 639px) { .desktop-filters { display: none; } }`}</style>

      {/* Active Filter Chips (reflect back Smart Search understanding) */}
      {filterChips.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <span className="muted" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
            Showing:
          </span>
          {filterChips.map((chip) => (
            <Chip key={chip.key} onRemove={chip.onRemove}>
              {chip.label}
            </Chip>
          ))}
          <Button size="sm" variant="ghost" onClick={clearAllFilters}>
            Clear all
          </Button>
        </div>
      )}

      {/* Live Result Count */}
      <div aria-live="polite" className="muted" style={{ fontSize: 'var(--text-sm)' }}>
        {filteredBooks.length.toLocaleString()} result{filteredBooks.length === 1 ? '' : 's'}
      </div>

      {/* Empty State + Did You Mean */}
      {filteredBooks.length === 0 ? (
        <EmptyState
          title={COPY.emptySearch(urlQuery || 'your filters')}
          description={
            didYouMean
              ? `Did you mean "${didYouMean}"?`
              : 'Try clearing some filters or searching by author or category.'
          }
          actions={
            <>
              {didYouMean && (
                <Button onClick={() => setInputVal(didYouMean)}>
                  Search &ldquo;{didYouMean}&rdquo;
                </Button>
              )}
              <Button variant="secondary" onClick={clearAllFilters}>
                Clear filters
              </Button>
            </>
          }
        />
      ) : viewMode === 'grid' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
            gap: 'var(--space-4)',
          }}
        >
          {visibleSlice.map(({ book, avail }) => {
            const availCopy = avail.copies.find((c) => c.status === 'available');
            return (
              <Card
                key={book.id}
                compact
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--space-3)' }}
              >
                <Link
                  to={`/books/${book.id}`}
                  style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <BookCover book={book} size="md" />
                  </div>
                  <div>
                    <div
                      dir="auto"
                      lang={book.language === 'ur' ? 'ur' : undefined}
                      style={{ fontWeight: 600, fontSize: 'var(--text-sm)', lineHeight: 1.3 }}
                    >
                      {book.title}
                    </div>
                    <div className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 2 }}>
                      {book.authors.join(', ')}
                    </div>
                  </div>
                </Link>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                    {avail.available > 0 ? (
                      <Badge variant="success">
                        {avail.available} of {avail.total}
                      </Badge>
                    ) : (
                      <Badge variant="info">On loan</Badge>
                    )}
                    <span className="muted" style={{ fontSize: 'var(--text-xs)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <MapPin size={12} aria-hidden="true" />
                      Shelf {book.shelf}
                    </span>
                  </div>

                  {isLibrarian ? (
                    <Button
                      size="sm"
                      variant={availCopy ? 'secondary' : 'ghost'}
                      fullWidth
                      disabled={!availCopy}
                      disabledReason={`All ${avail.total} copies are on loan or held.`}
                      onClick={() => navigate(`/circulation/issue?copyId=${availCopy.id}&bookId=${book.id}`)}
                    >
                      {availCopy ? 'Issue' : 'Unavailable'}
                    </Button>
                  ) : avail.available > 0 ? (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success-600)', fontWeight: 600 }}>
                      On shelf · Floor {book.floor}
                    </span>
                  ) : (
                    <Button size="sm" variant="secondary" fullWidth onClick={() => handleMemberReserve(book)}>
                      Reserve
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <DataTable
          caption="Library catalogue"
          rows={visibleSlice}
          rowKey={(r) => r.book.id}
          onRowClick={(r) => navigate(`/books/${r.book.id}`)}
          columns={[
            {
              key: 'title',
              label: 'Title & author',
              render: (r) => (
                <div>
                  <div style={{ fontWeight: 600 }} dir="auto">
                    {r.book.title}
                  </div>
                  <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                    {r.book.authors.join(', ')}
                  </div>
                </div>
              ),
            },
            {
              key: 'category',
              label: 'Category',
              render: (r) => CATEGORIES[r.book.category]?.label || r.book.category,
            },
            {
              key: 'year',
              label: 'Year',
              numeric: true,
              render: (r) => r.book.year || '—',
            },
            {
              key: 'avail',
              label: 'Available',
              numeric: true,
              render: (r) => (
                <Badge variant={r.avail.available > 0 ? 'success' : 'info'}>
                  {r.avail.available}/{r.avail.total}
                </Badge>
              ),
            },
            {
              key: 'shelf',
              label: 'Shelf',
              render: (r) => `Shelf ${r.book.shelf} · Fl ${r.book.floor}`,
            },
          ]}
        />
      )}

      {filteredBooks.length > limit && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button variant="secondary" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
            Load {Math.min(PAGE_SIZE, filteredBooks.length - limit)} more books ({filteredBooks.length - limit} remaining)
          </Button>
        </div>
      )}

      {/* Mobile Filters Drawer */}
      <Drawer open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="Filter catalogue">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {FilterControls}
          <Button onClick={() => setMobileFiltersOpen(false)}>
            Apply ({filteredBooks.length} results)
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
