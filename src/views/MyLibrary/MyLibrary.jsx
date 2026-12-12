// HCI: NH1, HP-GESTALT, ID-PHYS, HP-FITTS, NH9, PD-AGENT, US-ASSIST, NH8
import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw, Search, AlertTriangle, CheckCircle2, Sparkles, X } from 'lucide-react';
import { useStore } from '../../model/store';
import {
  buildMaps,
  getLoanProgress,
  getMemberStats,
  getReservationQueuePosition,
} from '../../model/selectors';
import { canRenew, computeFine } from '../../model/rules';
import { formatCurrency, formatRelativeDue, formatShortDate } from '../../model/schema';
import { COPY } from '../../config/microcopy';
import { useToast } from '../../controller/useToast';
import { PageHeader } from '../../layout/PageHeader';
import { Card } from '../../components/Card/Card';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { ProgressBar } from '../../components/ProgressBar/ProgressBar';
import { BookCover } from '../../components/BookCover/BookCover';
import { EmptyState } from '../../components/EmptyState/EmptyState';

export function MyLibrary({ openHelp }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { booksMap, membersMap } = useMemo(() => buildMaps(state), [state]);
  const member = membersMap[state.auth?.id] || state.members[0];
  const stats = useMemo(() => getMemberStats(member.id, state, new Date()), [member.id, state]);

  const sortedLoans = useMemo(
    () => [...stats.activeLoans].sort((a, b) => a.dueAt.localeCompare(b.dueAt)),
    [stats.activeLoans]
  );

  const dueSoonCount = sortedLoans.filter((l) => {
    const prog = getLoanProgress(l, new Date());
    return prog.remaining <= 2;
  }).length;

  const myReservations = state.reservations.filter(
    (r) => r.memberId === member.id && (r.status === 'waiting' || r.status === 'ready')
  );

  // Smart Assist recommendations based on borrowed categories (PD-AGENT)
  const borrowedCategories = useMemo(() => {
    const set = new Set();
    for (const l of stats.allLoans) {
      const b = booksMap[l.bookId];
      if (b) set.add(b.category);
    }
    return Array.from(set);
  }, [stats.allLoans, booksMap]);

  const recommendations = useMemo(() => {
    const borrowedBookIds = new Set(stats.allLoans.map((l) => l.bookId));
    return state.books
      .filter(
        (b) =>
          !b.deletedAt &&
          !borrowedBookIds.has(b.id) &&
          (borrowedCategories.length === 0 || borrowedCategories.includes(b.category))
      )
      .slice(0, 4);
  }, [state.books, stats.allLoans, borrowedCategories]);

  const handleRenew = (loan, book) => {
    const check = canRenew(loan, member, state.reservations, new Date());
    if (!check.ok) {
      showToast({ title: check.reason, type: 'warning' });
      return;
    }
    dispatch({ type: 'RENEW_LOAN', payload: { loanId: loan.id, nextDueAt: check.nextDueAt } });
    showToast({
      title: COPY.renewSuccess(
        book.title,
        formatShortDate(check.nextDueAt, state.settings.dateFormat),
        check.remaining - 1
      ),
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });
  };

  const summary = `You have ${sortedLoans.length} borrowed book${sortedLoans.length === 1 ? '' : 's'}${
    dueSoonCount > 0 ? ` · ${dueSoonCount} due soon` : ''
  }`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <PageHeader
        title={`Hi ${member.firstName}`}
        subtitle={summary}
        onHelp={() => openHelp?.('renew-reserve')}
        actions={
          <Button icon={Search} onClick={() => navigate('/catalogue')}>
            Search books
          </Button>
        }
      />

      {/* Current Loans */}
      <section aria-label="Your borrowed books" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <h2 className="display-h2">Your books</h2>
        {sortedLoans.length === 0 ? (
          <EmptyState
            title="You don't have any books checked out"
            description="Browse the catalogue to check availability and shelf locations."
            actions={<Button onClick={() => navigate('/catalogue')}>Browse catalogue</Button>}
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 'var(--space-4)' }}>
            {sortedLoans.map((loan) => {
              const book = booksMap[loan.bookId];
              if (!book) return null;
              const prog = getLoanProgress(loan, new Date());
              const fine = computeFine(loan, new Date());
              const renewCheck = canRenew(loan, member, state.reservations, new Date());
              const tone = fine.daysLate > 0 ? 'danger' : prog.remaining <= 1 ? 'warning' : 'primary';

              return (
                <Card key={loan.id} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                    <BookCover book={book} size="sm" />
                    <div style={{ flex: 1 }}>
                      <Link to={`/books/${book.id}`} style={{ fontWeight: 600, fontSize: 'var(--text-md)' }}>
                        {book.title}
                      </Link>
                      <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                        Due {formatShortDate(loan.dueAt, state.settings.dateFormat)} ·{' '}
                        <strong style={{ color: tone === 'danger' ? 'var(--color-danger-600)' : tone === 'warning' ? 'var(--color-warning-600)' : 'inherit' }}>
                          {formatRelativeDue(loan.dueAt)}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <ProgressBar
                    value={prog.elapsed}
                    max={prog.totalDays}
                    tone={tone}
                    label={`${prog.elapsed} of ${prog.totalDays} days`}
                  />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <Button
                      size="sm"
                      variant={renewCheck.ok ? 'primary' : 'secondary'}
                      icon={RefreshCw}
                      onClick={() => handleRenew(loan, book)}
                    >
                      Renew
                    </Button>
                    <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {renewCheck.ok
                        ? `${renewCheck.remaining} renewal${renewCheck.remaining === 1 ? '' : 's'} left`
                        : renewCheck.reason}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Reservations & Fines */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
        <Card>
          <h2 className="display-h2" style={{ marginBottom: 'var(--space-3)' }}>
            Reservations
          </h2>
          {myReservations.length === 0 ? (
            <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
              No active reservations. If a book is on loan in the Catalogue, tap Reserve to join the queue.
            </p>
          ) : (
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {myReservations.map((r) => {
                const book = booksMap[r.bookId];
                if (!book) return null;
                const pos = getReservationQueuePosition(r.id, r.bookId, state.reservations);
                return (
                  <li
                    key={r.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                      paddingBottom: 'var(--space-2)',
                      borderBottom: '1px solid var(--color-border)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <Link to={`/books/${book.id}`} style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                        {book.title}
                      </Link>
                      <div style={{ marginTop: 4 }}>
                        <Badge variant={r.status === 'ready' ? 'success' : 'hold'}>
                          {r.status === 'ready' ? 'Ready for pickup (48h hold)' : `#${pos} in queue`}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={X}
                      onClick={() => {
                        dispatch({ type: 'CANCEL_RESERVATION', payload: { reservationId: r.id } });
                        showToast({
                          title: `Cancelled reservation for "${book.title}"`,
                          type: 'info',
                          action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
                        });
                      }}
                    >
                      Cancel
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="display-h2" style={{ marginBottom: 'var(--space-3)' }}>
            Fines
          </h2>
          {stats.totalFine === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-success-600)', fontWeight: 600 }}>
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>None — all clear!</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-danger-600)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
                <AlertTriangle size={20} aria-hidden="true" />
                <span className="tabular-nums">{formatCurrency(stats.totalFine)}</span>
              </div>
              <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                Please settle fines at the library desk (PKR 10 per overdue day).
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Recommendations (PD-AGENT transparent assistant) */}
      {recommendations.length > 0 && (
        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--space-3)' }}>
            <Sparkles size={18} style={{ color: 'var(--color-primary-600)' }} aria-hidden="true" />
            <h2 className="display-h2">
              {borrowedCategories.length > 0
                ? `Because you borrowed ${borrowedCategories[0].charAt(0).toUpperCase() + borrowedCategories[0].slice(1)}`
                : 'Suggested for you'}
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 'var(--space-3)' }}>
            {recommendations.map((rec) => (
              <Card
                key={rec.id}
                interactive
                compact
                onClick={() => navigate(`/books/${rec.id}`)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'var(--space-2)' }}
              >
                <BookCover book={rec} size="sm" />
                <div style={{ fontWeight: 600, fontSize: 'var(--text-xs)' }}>{rec.title}</div>
                <div className="muted" style={{ fontSize: 11 }}>{rec.authors[0]}</div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
