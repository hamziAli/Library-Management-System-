// HCI: PD-MET, NH1, HP-GESTALT, NH9, DR-REC, NO4
import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, CornerDownLeft, RefreshCw, AlertTriangle } from 'lucide-react';
import { useStore } from '../../model/store';
import { buildMaps, getLoanProgress, getMemberStats } from '../../model/selectors';
import { canBorrow, canRenew, computeFine } from '../../model/rules';
import { formatCurrency, formatShortDate } from '../../model/schema';
import { COPY } from '../../config/microcopy';
import { useToast } from '../../controller/useToast';
import { PageHeader } from '../../layout/PageHeader';
import { LibraryCard } from '../../components/LibraryCard/LibraryCard';
import { Card } from '../../components/Card/Card';
import { Tabs } from '../../components/Tabs/Tabs';
import { ProgressBar } from '../../components/ProgressBar/ProgressBar';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { NotFound } from '../NotFound/NotFound';

export function MemberProfile({ openHelp }) {
  const { memberId } = useParams();
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [tab, setTab] = useState('current');
  const { booksMap, membersMap } = useMemo(() => buildMaps(state), [state]);
  const member = membersMap[memberId];

  if (!member) return <NotFound />;

  const stats = getMemberStats(member.id, state, new Date());
  const borrow = canBorrow(member, state.loans, booksMap, new Date());
  const historyLoans = stats.allLoans.filter((l) => Boolean(l.returnedAt));
  const fineLoans = stats.allLoans.filter(
    (l) => (l.fine?.amount || 0) > 0 || computeFine(l, new Date()).amount > 0
  );
  const memberRes = state.reservations.filter(
    (r) => r.memberId === member.id && (r.status === 'waiting' || r.status === 'ready')
  );

  const handleRenew = (loan, book) => {
    const check = canRenew(loan, member, state.reservations, new Date());
    if (!check.ok) {
      showToast({ title: check.reason, type: 'warning' });
      return;
    }
    dispatch({ type: 'RENEW_LOAN', payload: { loanId: loan.id, nextDueAt: check.nextDueAt } });
    showToast({
      title: COPY.renewSuccess(book.title, formatShortDate(check.nextDueAt), check.remaining - 1),
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <PageHeader
        title={`${member.firstName} ${member.lastName}`}
        subtitle={`${member.id} · ${member.programme || member.type}`}
        breadcrumbs={[{ label: 'Members', to: '/members' }, { label: `${member.firstName} ${member.lastName}` }]}
        onHelp={() => openHelp?.('members-guide')}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                const nextStatus = member.status === 'suspended' ? 'active' : 'suspended';
                dispatch({ type: 'EDIT_MEMBER', payload: { memberId: member.id, patch: { status: nextStatus } } });
                showToast({
                  title: `${member.firstName} marked as ${nextStatus}`,
                  type: 'info',
                  action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
                });
              }}
            >
              {member.status === 'suspended' ? 'Reactivate' : 'Suspend'}
            </Button>
            <Button
              icon={ArrowUpRight}
              onClick={() => navigate(`/circulation/issue?memberId=${member.id}`)}
            >
              Issue book
            </Button>
          </>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)', alignItems: 'stretch' }}>
        <LibraryCard member={member} stats={stats} />

        <Card style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
          {borrow.eligible ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-success-600)', fontWeight: 600 }}>
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>Eligible to borrow ({borrow.maxLoans - stats.activeCount} slots remaining)</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-danger-600)', fontWeight: 600 }}>
                <AlertTriangle size={20} aria-hidden="true" />
                <span>Borrowing paused</span>
              </div>
              <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                {borrow.reasons[0]}
              </p>
              {borrow.overdueLoans[0] && (
                <div>
                  <Button
                    size="sm"
                    onClick={() =>
                      navigate(`/circulation/return?scan=${encodeURIComponent(borrow.overdueLoans[0].loan.copyId)}`)
                    }
                  >
                    Go to return
                  </Button>
                </div>
              )}
            </div>
          )}
          <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
            Email: {member.email} · Phone: {member.phone || '—'} · Joined{' '}
            {formatShortDate(member.joinedAt, state.settings.dateFormat)}
          </div>
        </Card>
      </div>

      <Tabs
        ariaLabel="Member profile sections"
        activeKey={tab}
        onChange={setTab}
        tabs={[
          { key: 'current', label: 'Current loans', count: stats.activeLoans.length },
          { key: 'history', label: 'History', count: historyLoans.length },
          { key: 'fines', label: 'Fines', count: fineLoans.length },
          { key: 'reservations', label: 'Reservations', count: memberRes.length },
        ]}
      />

      {tab === 'current' && (
        <Card>
          {stats.activeLoans.length === 0 ? (
            <p className="muted">No active loans.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {stats.activeLoans.map((loan) => {
                const book = booksMap[loan.bookId];
                if (!book) return null;
                const prog = getLoanProgress(loan, new Date());
                const fine = computeFine(loan, new Date());
                return (
                  <div
                    key={loan.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 'var(--space-4)',
                      padding: 'var(--space-3)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ minWidth: 220, flex: 1 }}>
                      <Link to={`/books/${book.id}`} style={{ fontWeight: 600 }}>
                        {book.title}
                      </Link>
                      <div className="muted" style={{ fontSize: 'var(--text-xs)', marginBottom: 6 }}>
                        {loan.copyId} · Due {formatShortDate(loan.dueAt, state.settings.dateFormat)}
                      </div>
                      <ProgressBar
                        value={prog.elapsed}
                        max={prog.totalDays}
                        tone={fine.daysLate > 0 ? 'danger' : prog.remaining <= 1 ? 'warning' : 'primary'}
                        label={fine.daysLate > 0 ? `${fine.daysLate} days overdue (${formatCurrency(fine.amount)})` : `${prog.remaining} days left`}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button size="sm" variant="secondary" icon={RefreshCw} onClick={() => handleRenew(loan, book)}>
                        Renew
                      </Button>
                      <Button
                        size="sm"
                        icon={CornerDownLeft}
                        onClick={() => navigate(`/circulation/return?scan=${encodeURIComponent(loan.copyId)}`)}
                      >
                        Return
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {tab === 'history' && (
        <Card>
          {historyLoans.length === 0 ? (
            <p className="muted">No returned loans yet.</p>
          ) : (
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {historyLoans.map((l) => (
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
                  <span>{booksMap[l.bookId]?.title || l.bookId}</span>
                  <span className="muted">
                    Returned {formatShortDate(l.returnedAt, state.settings.dateFormat)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'fines' && (
        <Card>
          {fineLoans.length === 0 ? (
            <p className="muted">No fines on record.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {fineLoans.map((l) => {
                const fine = l.returnedAt ? l.fine : { ...computeFine(l, new Date()), status: 'accruing' };
                return (
                  <div
                    key={l.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 'var(--space-3)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{booksMap[l.bookId]?.title || l.bookId}</div>
                      <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                        Status: {fine.status.replace('_', ' ')}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <strong className="tabular-nums">{formatCurrency(fine.amount)}</strong>
                      {l.returnedAt && l.fine?.status === 'on_account' && (
                        <Button
                          size="sm"
                          onClick={() => {
                            dispatch({ type: 'MARK_FINE_PAID', payload: { loanId: l.id } });
                            showToast({
                              title: 'Marked fine as paid',
                              type: 'success',
                              action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
                            });
                          }}
                        >
                          Mark paid
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {tab === 'reservations' && (
        <Card>
          {memberRes.length === 0 ? (
            <p className="muted">No active reservations.</p>
          ) : (
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {memberRes.map((r) => (
                <li key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-2) 0' }}>
                  <span>{booksMap[r.bookId]?.title || r.bookId}</span>
                  <Badge variant={r.status === 'ready' ? 'success' : 'hold'}>{r.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
