// HCI: NO4, NH8, PAT-DISCLOSE, NH2, NH5, PD-HYP, HP-STM
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Edit,
  MapPin,
  Plus,
  Trash2,
  ArrowUpRight,
  CornerDownLeft,
  BookmarkCheck,
} from 'lucide-react';
import { useStore } from '../../model/store';
import { buildMaps, getBookAvailability } from '../../model/selectors';
import { canDeleteBook, canReserve, formatISBN } from '../../model/rules';
import { formatShortDate } from '../../model/schema';
import { CATEGORIES } from '../../config/categories';
import { COPY } from '../../config/microcopy';
import { useToast } from '../../controller/useToast';
import { PageHeader } from '../../layout/PageHeader';
import { BookCover } from '../../components/BookCover/BookCover';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Tabs } from '../../components/Tabs/Tabs';
import { Modal } from '../../components/Modal/Modal';
import { NotFound } from '../NotFound/NotFound';

export function BookDetails({ openHelp }) {
  const { bookId } = useParams();
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('copies');
  const [descOpen, setDescOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const isLibrarian = state.auth?.role === 'librarian';
  const { booksMap, membersMap, copiesByBook } = useMemo(() => buildMaps(state), [state]);
  const book = booksMap[bookId];

  // Keyboard E to edit (TAG consistency §3.6.4)
  useEffect(() => {
    if (!isLibrarian || !book || !(state.settings.shortcutsEnabled ?? true)) return undefined;
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key.toLowerCase() === 'e' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        navigate(`/books/${book.id}/edit`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLibrarian, book, state.settings.shortcutsEnabled, navigate]);

  if (!book) {
    return <NotFound />;
  }

  const avail = getBookAvailability(book.id, copiesByBook, state.loans);
  const cat = CATEGORIES[book.category] || CATEGORIES.fiction;
  const deleteCheck = canDeleteBook(book, state.copies);

  const bookLoans = state.loans.filter((l) => l.bookId === book.id);
  const waitingCount = state.reservations.filter(
    (r) => r.bookId === book.id && r.status === 'waiting'
  ).length;

  const similarBooks = state.books
    .filter((b) => !b.deletedAt && b.id !== book.id && b.category === book.category)
    .slice(0, 4);

  const firstAvailCopy = avail.copies.find((c) => c.status === 'available');
  const currentMember = !isLibrarian ? membersMap[state.auth?.id] : null;

  const handleMemberReserve = () => {
    if (!currentMember) return;
    const check = canReserve(currentMember, book, state.copies, state.loans, state.reservations);
    if (!check.ok) {
      showToast({ title: check.reason, type: 'warning' });
      return;
    }
    dispatch({ type: 'RESERVE_BOOK', payload: { bookId: book.id, memberId: currentMember.id } });
    showToast({
      title: COPY.reserveSuccess(book.title, waitingCount + 1),
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <PageHeader
        title={book.title}
        breadcrumbs={[
          { label: 'Catalogue', to: '/catalogue' },
          { label: cat.label, to: `/catalogue?cat=${book.category}` },
          { label: book.title },
        ]}
        onHelp={() => openHelp?.('search-tips')}
        actions={
          isLibrarian ? (
            <>
              <Button
                variant="secondary"
                icon={Trash2}
                disabled={!deleteCheck.ok}
                disabledReason={deleteCheck.reason}
                onClick={() => setDeleteModalOpen(true)}
              >
                Delete
              </Button>
              <Button
                variant="secondary"
                icon={Edit}
                shortcut="E"
                onClick={() => navigate(`/books/${book.id}/edit`)}
              >
                Edit
              </Button>
              <Button
                icon={ArrowUpRight}
                disabled={!firstAvailCopy}
                disabledReason="All copies are currently on loan or on hold."
                onClick={() =>
                  navigate(`/circulation/issue?copyId=${firstAvailCopy.id}&bookId=${book.id}`)
                }
              >
                Issue
              </Button>
            </>
          ) : avail.available === 0 ? (
            <Button icon={BookmarkCheck} onClick={handleMemberReserve}>
              Reserve
            </Button>
          ) : null
        }
      />

      {/* Hero summary */}
      <Card>
        <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <BookCover book={book} size="lg" />
          <div style={{ flex: 1, minWidth: 240, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div>
              <div style={{ fontSize: 'var(--text-md)', fontWeight: 500 }}>
                By{' '}
                {book.authors.map((author, idx) => (
                  <React.Fragment key={author}>
                    {idx > 0 && ', '}
                    <Link to={`/catalogue?q=${encodeURIComponent(author)}`}>{author}</Link>
                  </React.Fragment>
                ))}
              </div>
              <div className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                {cat.label} · {book.language === 'ur' ? 'Urdu' : 'English'} · {book.year || '—'} ·{' '}
                {book.publisher || 'Publisher n/a'}
              </div>
              <div className="muted tabular-nums" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                ISBN {formatISBN(book.isbn)}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
              {avail.available > 0 ? (
                <Badge variant="success">
                  {avail.available} of {avail.total} copies available
                </Badge>
              ) : (
                <Badge variant="info">
                  All {avail.total} copies on loan
                  {avail.nextDue ? ` · Next due ${formatShortDate(avail.nextDue, state.settings.dateFormat)}` : ''}
                </Badge>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', fontWeight: 500 }}>
                <MapPin size={16} style={{ color: 'var(--color-primary-600)' }} aria-hidden="true" />
                Shelf {book.shelf}, Floor {book.floor}
              </span>
              {waitingCount > 0 && (
                <Badge variant="hold">{waitingCount} waiting in queue</Badge>
              )}
            </div>

            {/* Progressive disclosure description */}
            {book.description && (
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
                <button
                  type="button"
                  aria-expanded={descOpen}
                  onClick={() => setDescOpen((v) => !v)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 600,
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-primary-700)',
                  }}
                >
                  {descOpen ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
                  <span>Description</span>
                </button>
                {descOpen && (
                  <p style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', maxWidth: '68ch' }}>
                    {book.description}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      <Tabs
        ariaLabel="Book sections"
        activeKey={activeTab}
        onChange={setActiveTab}
        tabs={[
          { key: 'copies', label: 'Copies', count: avail.total },
          ...(isLibrarian ? [{ key: 'history', label: 'Loan history', count: bookLoans.length }] : []),
          { key: 'details', label: 'Details' },
        ]}
      />

      {activeTab === 'copies' && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)' }}>
              Shelf copies
            </h2>
            {isLibrarian && (
              <Button
                size="sm"
                variant="secondary"
                icon={Plus}
                onClick={() => {
                  dispatch({ type: 'ADD_COPIES', payload: { bookId: book.id, count: 1 } });
                  showToast({
                    title: `Added 1 copy to ${book.title}`,
                    type: 'success',
                    action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
                  });
                }}
              >
                Add copy
              </Button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {avail.copies.map((c) => {
              const activeLoan = state.loans.find((l) => l.copyId === c.id && !l.returnedAt);
              const borrower = activeLoan ? membersMap[activeLoan.memberId] : null;
              const holder = c.holdForMemberId ? membersMap[c.holdForMemberId] : null;

              return (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                    <strong className="tabular-nums">Copy {c.copyNo}</strong>
                    {isLibrarian && (
                      <span className="muted tabular-nums" style={{ fontSize: 'var(--text-xs)' }}>
                        {c.id}
                      </span>
                    )}

                    {c.status === 'available' && <Badge variant="success">On shelf</Badge>}
                    {c.status === 'on_loan' && (
                      <Badge variant="info">
                        On loan
                        {isLibrarian && borrower ? ` · ${borrower.firstName} ${borrower.lastName}` : ''}
                      </Badge>
                    )}
                    {c.status === 'on_hold' && (
                      <Badge variant="hold">
                        Held{isLibrarian && holder ? ` for ${holder.firstName} ${holder.lastName}` : ''} until{' '}
                        {formatShortDate(c.holdUntil, state.settings.dateFormat)}
                      </Badge>
                    )}
                  </div>

                  {isLibrarian && (
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      {c.status === 'available' && (
                        <Button
                          size="sm"
                          icon={ArrowUpRight}
                          onClick={() => navigate(`/circulation/issue?copyId=${c.id}&bookId=${book.id}`)}
                        >
                          Issue
                        </Button>
                      )}
                      {c.status === 'on_loan' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={CornerDownLeft}
                          onClick={() => navigate(`/circulation/return?scan=${encodeURIComponent(c.id)}`)}
                        >
                          Return
                        </Button>
                      )}
                      {c.status === 'on_hold' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() =>
                              navigate(
                                `/circulation/issue?copyId=${c.id}&bookId=${book.id}&memberId=${c.holdForMemberId}`
                              )
                            }
                          >
                            Issue to holder
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              dispatch({ type: 'RELEASE_HOLD', payload: { copyId: c.id } });
                              showToast({ title: `Released hold on ${c.id}`, type: 'info' });
                            }}
                          >
                            Release hold
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {activeTab === 'history' && isLibrarian && (
        <Card>
          <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-3)' }}>
            Loan history
          </h2>
          {bookLoans.length === 0 ? (
            <p className="muted">No loans recorded for this book yet.</p>
          ) : (
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {bookLoans.map((l) => {
                const m = membersMap[l.memberId];
                return (
                  <li
                    key={l.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: 'var(--space-2) 0',
                      borderBottom: '1px solid var(--color-border)',
                      fontSize: 'var(--text-sm)',
                    }}
                  >
                    <span>
                      <strong>{m ? `${m.firstName} ${m.lastName}` : l.memberId}</strong> ({l.copyId})
                    </span>
                    <span className="muted">
                      Issued {formatShortDate(l.issuedAt, state.settings.dateFormat)} ·{' '}
                      {l.returnedAt
                        ? `Returned ${formatShortDate(l.returnedAt, state.settings.dateFormat)}`
                        : `Due ${formatShortDate(l.dueAt, state.settings.dateFormat)}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {activeTab === 'details' && (
        <Card>
          <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
            <div>
              <dt className="muted">ISBN</dt>
              <dd className="tabular-nums" style={{ margin: 0, fontWeight: 600 }}>{formatISBN(book.isbn)}</dd>
            </div>
            <div>
              <dt className="muted">Publisher</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{book.publisher || '—'}</dd>
            </div>
            <div>
              <dt className="muted">Year</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{book.year || '—'}</dd>
            </div>
            <div>
              <dt className="muted">Pages</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{book.pages || '—'}</dd>
            </div>
            <div>
              <dt className="muted">Location</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>Shelf {book.shelf}, Floor {book.floor}</dd>
            </div>
          </dl>
        </Card>
      )}

      {/* Similar books (hypertext PD-HYP) */}
      {similarBooks.length > 0 && (
        <section>
          <h2 className="display-h2" style={{ marginBottom: 'var(--space-3)' }}>
            Similar books in {cat.label}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 'var(--space-3)' }}>
            {similarBooks.map((sb) => (
              <Card
                key={sb.id}
                interactive
                compact
                onClick={() => navigate(`/books/${sb.id}`)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'var(--space-2)' }}
              >
                <BookCover book={sb} size="sm" />
                <div style={{ fontWeight: 600, fontSize: 'var(--text-xs)' }}>{sb.title}</div>
                <div className="muted" style={{ fontSize: 11 }}>{sb.authors[0]}</div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Delete confirmation modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={COPY.deleteConfirm(book.title, avail.total)}
        footer={
          <>
            <Button variant="secondary" data-safe-focus="true" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                dispatch({ type: 'DELETE_BOOK', payload: { bookId: book.id } });
                setDeleteModalOpen(false);
                showToast({
                  title: `Deleted "${book.title}"`,
                  type: 'info',
                  action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
                });
                navigate('/catalogue');
              }}
            >
              Delete book
            </Button>
          </>
        }
      >
        <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
          You can restore this book within 30 days from Settings › Data › Recently deleted, or click Undo immediately.
        </p>
      </Modal>
    </div>
  );
}
