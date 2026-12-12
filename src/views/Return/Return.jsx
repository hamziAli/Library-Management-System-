// HCI: SH2, NH7, IM-ERR, NH1, LAY-ALN, NH9, HP-GESTALT, DF-TM, SH6
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  Send,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Trash2,
  BookmarkCheck,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../../model/store';
import { buildMaps, getLoanProgress } from '../../model/selectors';
import { canRenew, computeFine, getWaitingReservationOnReturn } from '../../model/rules';
import { formatCurrency, formatShortDate } from '../../model/schema';
import { COPY } from '../../config/microcopy';
import { useToast } from '../../controller/useToast';
import { useBarcodeScanner } from '../../controller/scanner';
import { useStudy } from '../../controller/studyLogger';
import { PageHeader } from '../../layout/PageHeader';
import { Tabs } from '../../components/Tabs/Tabs';
import { Card } from '../../components/Card/Card';
import { Autocomplete } from '../../components/Autocomplete/Autocomplete';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { DataTable } from '../../components/DataTable/DataTable';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { ProgressBar } from '../../components/ProgressBar/ProgressBar';

export function Return({ openHelp }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const { logEvent } = useStudy();

  const activeTab = searchParams.get('tab') || 'return';
  const { booksMap, membersMap, copiesMap } = useMemo(() => buildMaps(state), [state]);

  const [scanQuery, setScanQuery] = useState('');
  const [returnList, setReturnList] = useState([]); // [{ key, copyId, valid, loan, book, member, daysLate, fineAmount, breakdown, reason, selected }]
  const [fineHandling, setFineHandling] = useState(''); // '' | 'collected' | 'on_account'
  const [holdPrompt, setHoldPrompt] = useState(null); // { copyId, book, reservation, member }
  const [selectedOverdueIds, setSelectedOverdueIds] = useState([]);
  const inputRef = useRef(null);

  const addCopyToReturnList = useCallback(
    (rawCode) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return;

      // Prevent duplicate entry
      if (returnList.some((r) => r.copyId === code)) {
        showToast({ title: `${code} is already in the return list.`, type: 'info' });
        return;
      }

      const activeLoan = state.loans.find((l) => l.copyId === code && !l.returnedAt);
      if (activeLoan) {
        const book = booksMap[activeLoan.bookId];
        const member = membersMap[activeLoan.memberId];
        const fineInfo = computeFine(activeLoan, new Date());
        setReturnList((prev) => [
          ...prev,
          {
            key: activeLoan.id,
            copyId: code,
            valid: true,
            loan: activeLoan,
            book,
            member,
            daysLate: fineInfo.daysLate,
            fineAmount: fineInfo.amount,
            breakdown: fineInfo.breakdown,
            selected: true,
          },
        ]);
        setScanQuery('');
        return;
      }

      // Not an active loan — explain why!
      const copy = copiesMap[code];
      const lastReturned = state.loans.find((l) => l.copyId === code && l.returnedAt);
      const reason = lastReturned
        ? COPY.returnNotOnLoan(formatShortDate(lastReturned.returnedAt, state.settings.dateFormat))
        : copy
          ? `Copy ${code} is currently ${copy.status.replace('_', ' ')}, not on loan.`
          : `Barcode "${code}" not found in catalogue.`;

      setReturnList((prev) => [
        ...prev,
        {
          key: `INVALID-${code}-${Date.now()}`,
          copyId: code,
          valid: false,
          book: copy ? booksMap[copy.bookId] : null,
          reason,
          selected: false,
        },
      ]);
      logEvent('errors');
      setScanQuery('');
    },
    [returnList, state.loans, state.settings.dateFormat, booksMap, membersMap, copiesMap, showToast, logEvent]
  );

  // Support ?scan=LN-... from Dashboard / Member Profile / Command Palette
  useEffect(() => {
    const scanParam = searchParams.get('scan');
    if (scanParam) {
      addCopyToReturnList(scanParam);
      const next = new URLSearchParams(searchParams);
      next.delete('scan');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, addCopyToReturnList, setSearchParams]);

  useBarcodeScanner(addCopyToReturnList, activeTab === 'return');

  const activeLoans = useMemo(() => {
    return state.loans
      .filter((l) => !l.returnedAt)
      .map((l) => ({
        loan: l,
        book: booksMap[l.bookId],
        member: membersMap[l.memberId],
        fine: computeFine(l, new Date()),
      }))
      .filter((x) => x.book && x.member);
  }, [state.loans, booksMap, membersMap]);

  const overdueLoans = useMemo(
    () => activeLoans.filter((x) => x.fine.daysLate > 0).sort((a, b) => b.fine.daysLate - a.fine.daysLate),
    [activeLoans]
  );

  const openReservations = useMemo(
    () =>
      state.reservations
        .filter((r) => r.status === 'waiting' || r.status === 'ready')
        .map((r) => ({
          res: r,
          book: booksMap[r.bookId],
          member: membersMap[r.memberId],
        }))
        .filter((x) => x.book && x.member),
    [state.reservations, booksMap, membersMap]
  );

  const searchSuggestions = useMemo(() => {
    const q = scanQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return activeLoans
      .filter(
        (x) =>
          x.loan.copyId.toLowerCase().includes(q) ||
          x.book.title.toLowerCase().includes(q) ||
          `${x.member.firstName} ${x.member.lastName}`.toLowerCase().includes(q)
      )
      .slice(0, 6)
      .map((x) => ({
        id: x.loan.copyId,
        title: `${x.book.title} (${x.loan.copyId})`,
        subtitle: `Borrowed by ${x.member.firstName} ${x.member.lastName} · Due ${formatShortDate(x.loan.dueAt)}`,
        right:
          x.fine.daysLate > 0 ? (
            <Badge variant="danger">{formatCurrency(x.fine.amount)}</Badge>
          ) : (
            <Badge variant="success">On time</Badge>
          ),
      }));
  }, [scanQuery, activeLoans]);

  const selectedRows = returnList.filter((r) => r.valid && r.selected);
  const totalFines = selectedRows.reduce((sum, r) => sum + r.fineAmount, 0);
  const needsFineDecision = totalFines > 0 && !fineHandling;

  const handleCompleteReturns = () => {
    if (!selectedRows.length || needsFineDecision) return;

    const loanIds = selectedRows.map((r) => r.loan.id);
    dispatch({
      type: 'RETURN_BATCH',
      payload: { loanIds, fineHandling: fineHandling || 'collected' },
    });

    // Check if any returned book has a waiting reservation (R7)
    for (const r of selectedRows) {
      const waiting = getWaitingReservationOnReturn(r.book.id, state.reservations);
      if (waiting) {
        const resMember = membersMap[waiting.memberId];
        setHoldPrompt({
          copyId: r.copyId,
          book: r.book,
          reservation: waiting,
          member: resMember,
        });
        break;
      }
    }

    const fineText = totalFines > 0 ? ` · ${formatCurrency(totalFines)} ${fineHandling === 'collected' ? 'collected' : 'added to account'}` : '';
    showToast({
      title: `Returned ${loanIds.length} book${loanIds.length === 1 ? '' : 's'}${fineText}`,
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });

    setReturnList([]);
    setFineHandling('');
    inputRef.current?.focus();
  };

  const handleRenew = (item) => {
    const check = canRenew(item.loan, item.member, state.reservations, new Date());
    if (!check.ok) {
      showToast({ title: check.reason, type: 'warning' });
      return;
    }
    dispatch({ type: 'RENEW_LOAN', payload: { loanId: item.loan.id, nextDueAt: check.nextDueAt } });
    showToast({
      title: COPY.renewSuccess(
        item.book.title,
        formatShortDate(check.nextDueAt, state.settings.dateFormat),
        check.remaining - 1
      ),
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <Tabs
        ariaLabel="Circulation views"
        activeKey={activeTab}
        onChange={(key) => {
          if (key === 'issue') navigate('/circulation/issue');
          else setSearchParams({ tab: key });
        }}
        tabs={[
          { key: 'issue', label: 'Issue' },
          { key: 'return', label: 'Return', count: returnList.length || null },
          { key: 'active', label: 'Active loans', count: activeLoans.length },
          { key: 'overdue', label: 'Overdue', count: overdueLoans.length },
          { key: 'reservations', label: 'Reservations', count: openReservations.length },
        ]}
      />

      {activeTab === 'return' && (
        <>
          <PageHeader
            title="Return books"
            subtitle="Scan multiple returned books into a single batch; overdue fines compute automatically."
            breadcrumbs={[{ label: 'Circulation', to: '/circulation/issue' }, { label: 'Return' }]}
            onHelp={() => openHelp?.('return-fines')}
            actions={
              <span className="scan-pulse">
                <span className="scan-pulse-dot" aria-hidden="true" />
                Ready to scan
              </span>
            }
          />

          <Card>
            <Autocomplete
              inputRef={inputRef}
              focusOnMount
              scanTarget
              label="Scan a book barcode or search by title / member"
              placeholder="e.g. LN-00102-1, LN-00087-2, or book title…"
              value={scanQuery}
              onChange={setScanQuery}
              options={searchSuggestions}
              onSelect={(opt) => addCopyToReturnList(opt.id)}
            />
          </Card>

          {holdPrompt && (
            <div
              role="status"
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--color-warning-50)',
                border: '1.5px solid var(--color-warning-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-3)',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <strong>{holdPrompt.book.title}</strong> is reserved by{' '}
                <strong>
                  {holdPrompt.member?.firstName} {holdPrompt.member?.lastName}
                </strong>
                . Put copy {holdPrompt.copyId} on the hold shelf?
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <Button
                  size="sm"
                  icon={BookmarkCheck}
                  onClick={() => {
                    dispatch({
                      type: 'HOLD_COPY_FOR_RESERVATION',
                      payload: { copyId: holdPrompt.copyId, reservationId: holdPrompt.reservation.id },
                    });
                    showToast({
                      title: `Held ${holdPrompt.copyId} for ${holdPrompt.member?.firstName} (48 hours)`,
                      type: 'success',
                    });
                    setHoldPrompt(null);
                  }}
                >
                  Hold for {holdPrompt.member?.firstName}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setHoldPrompt(null)}>
                  Not now
                </Button>
              </div>
            </div>
          )}

          {returnList.length === 0 ? (
            <EmptyState
              title="No books scanned yet"
              description="Scan a barcode (like LN-00102-1) or search by title above to start a batch return."
            />
          ) : (
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h2 className="display-h2">Return list ({returnList.length})</h2>
                <Button size="sm" variant="ghost" icon={Trash2} onClick={() => setReturnList([])}>
                  Clear list
                </Button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {returnList.map((row) => (
                  <div
                    key={row.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 'var(--space-3)',
                      padding: 'var(--space-3)',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${row.valid ? 'var(--color-border)' : 'var(--color-danger-600)'}`,
                      background: row.valid ? 'var(--color-surface)' : 'var(--color-danger-50)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <input
                        type="checkbox"
                        checked={row.selected}
                        disabled={!row.valid}
                        aria-label={`Include ${row.copyId} in return batch`}
                        onChange={(e) =>
                          setReturnList((prev) =>
                            prev.map((x) => (x.key === row.key ? { ...x, selected: e.target.checked } : x))
                          )
                        }
                      />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                          {row.book ? row.book.title : row.copyId}{' '}
                          <span className="muted tabular-nums">· {row.copyId}</span>
                        </div>
                        {row.valid ? (
                          <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                            {row.member.firstName} {row.member.lastName} ({row.member.id}) · {row.breakdown}
                          </div>
                        ) : (
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger-600)', fontWeight: 500 }}>
                            {row.reason}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      {row.valid ? (
                        <>
                          <Badge variant={row.daysLate > 0 ? 'danger' : 'success'}>
                            {row.daysLate > 0 ? `${row.daysLate} days late` : 'On time'}
                          </Badge>
                          <span className="tabular-nums" style={{ fontWeight: 700, minWidth: 74, textAlign: 'right' }}>
                            {formatCurrency(row.fineAmount)}
                          </span>
                        </>
                      ) : (
                        <Badge variant="danger">Excluded</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: 'var(--space-4)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
                  <span>Total fines</span>
                  <span className="tabular-nums" style={{ fontSize: 'var(--text-lg)' }}>
                    {formatCurrency(totalFines)}
                  </span>
                </div>

                {/* Forcing function (IM-ERR lapses): fine decision required before completion */}
                {totalFines > 0 && (
                  <fieldset
                    style={{
                      border: '1.5px solid var(--color-warning-600)',
                      background: 'var(--color-warning-50)',
                      borderRadius: 'var(--radius-md)',
                      padding: 'var(--space-3)',
                    }}
                  >
                    <legend style={{ fontWeight: 600, fontSize: 'var(--text-sm)', padding: '0 6px' }}>
                      Collect {formatCurrency(totalFines)} fine before completing
                    </legend>
                    <div style={{ display: 'flex', gap: 'var(--space-5)', flexWrap: 'wrap', marginTop: 4 }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="fineHandling"
                          value="collected"
                          checked={fineHandling === 'collected'}
                          onChange={(e) => setFineHandling(e.target.value)}
                        />
                        <span>Collected now</span>
                      </label>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="fineHandling"
                          value="on_account"
                          checked={fineHandling === 'on_account'}
                          onChange={(e) => setFineHandling(e.target.value)}
                        />
                        <span>Add to member&apos;s account</span>
                      </label>
                    </div>
                  </fieldset>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    size="lg"
                    icon={Check}
                    disabled={!selectedRows.length || needsFineDecision}
                    disabledReason={
                      needsFineDecision
                        ? 'Choose how to handle the overdue fine first'
                        : 'Select at least one valid return'
                    }
                    onClick={handleCompleteReturns}
                  >
                    Complete {selectedRows.length} return{selectedRows.length === 1 ? '' : 's'}
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </>
      )}

      {activeTab === 'active' && (
        <>
          <PageHeader
            title="Active loans"
            subtitle={`${activeLoans.length} copies currently borrowed`}
            onHelp={() => openHelp?.('renew-reserve')}
          />
          <DataTable
            caption="Active library loans"
            rows={activeLoans}
            rowKey={(r) => r.loan.id}
            columns={[
              {
                key: 'book',
                label: 'Book & copy',
                render: (r) => (
                  <div>
                    <Link to={`/books/${r.book.id}`} style={{ fontWeight: 600 }}>
                      {r.book.title}
                    </Link>
                    <div className="muted tabular-nums" style={{ fontSize: 'var(--text-xs)' }}>
                      {r.loan.copyId}
                    </div>
                  </div>
                ),
              },
              {
                key: 'member',
                label: 'Member',
                render: (r) => (
                  <Link to={`/members/${r.member.id}`}>
                    {r.member.firstName} {r.member.lastName} ({r.member.id})
                  </Link>
                ),
              },
              {
                key: 'due',
                label: 'Due date',
                render: (r) => {
                  const prog = getLoanProgress(r.loan, new Date());
                  return (
                    <div style={{ minWidth: 160 }}>
                      <ProgressBar
                        value={prog.elapsed}
                        max={prog.totalDays}
                        tone={r.fine.daysLate > 0 ? 'danger' : prog.remaining <= 1 ? 'warning' : 'primary'}
                        label={`${formatShortDate(r.loan.dueAt, state.settings.dateFormat)}`}
                      />
                    </div>
                  );
                },
              },
              {
                key: 'actions',
                label: 'Actions',
                render: (r) => (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={RefreshCw}
                      onClick={() => handleRenew(r)}
                    >
                      Renew
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSearchParams({ tab: 'return', scan: r.loan.copyId });
                      }}
                    >
                      Return
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </>
      )}

      {activeTab === 'overdue' && (
        <>
          <PageHeader
            title="Overdue loans"
            subtitle={`${overdueLoans.length} overdue items`}
            onHelp={() => openHelp?.('return-fines')}
          />
          <DataTable
            caption="Overdue loans"
            rows={overdueLoans}
            rowKey={(r) => r.loan.id}
            selectable
            selectedIds={selectedOverdueIds}
            onSelectChange={setSelectedOverdueIds}
            bulkActions={
              <Button
                size="sm"
                icon={Send}
                onClick={() => {
                  const chosen = overdueLoans.filter((o) => selectedOverdueIds.includes(o.loan.id));
                  dispatch({
                    type: 'SEND_REMINDERS',
                    payload: {
                      loanIds: chosen.map((c) => c.loan.id),
                      memberNames: chosen.map((c) => `${c.member.firstName} ${c.member.lastName}`),
                    },
                  });
                  showToast({
                    title: `Sent ${chosen.length} overdue reminder${chosen.length === 1 ? '' : 's'} (simulated)`,
                    type: 'success',
                  });
                  setSelectedOverdueIds([]);
                }}
              >
                Send reminder ({selectedOverdueIds.length})
              </Button>
            }
            columns={[
              {
                key: 'book',
                label: 'Book',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.book.title}</div>
                    <div className="muted tabular-nums" style={{ fontSize: 'var(--text-xs)' }}>
                      {r.loan.copyId}
                    </div>
                  </div>
                ),
              },
              {
                key: 'member',
                label: 'Member',
                render: (r) => (
                  <Link to={`/members/${r.member.id}`}>
                    {r.member.firstName} {r.member.lastName}
                  </Link>
                ),
              },
              {
                key: 'late',
                label: 'Status',
                render: (r) => (
                  <Badge variant="danger" icon={AlertTriangle}>
                    {r.daysLate ?? r.fine.daysLate} days late
                  </Badge>
                ),
              },
              {
                key: 'fine',
                label: 'Fine',
                numeric: true,
                render: (r) => formatCurrency(r.fine.amount),
              },
              {
                key: 'action',
                label: 'Action',
                render: (r) => (
                  <Button
                    size="sm"
                    onClick={() => setSearchParams({ tab: 'return', scan: r.loan.copyId })}
                  >
                    Return
                  </Button>
                ),
              },
            ]}
            empty={<EmptyState title={COPY.nothingOverdue} />}
          />
        </>
      )}

      {activeTab === 'reservations' && (
        <>
          <PageHeader
            title="Reservations"
            subtitle="Reorder waiting queues or cancel holds."
            onHelp={() => openHelp?.('renew-reserve')}
          />
          <DataTable
            caption="Active reservations"
            rows={openReservations}
            rowKey={(r) => r.res.id}
            columns={[
              {
                key: 'book',
                label: 'Book',
                render: (r) => <Link to={`/books/${r.book.id}`}>{r.book.title}</Link>,
              },
              {
                key: 'member',
                label: 'Member',
                render: (r) => `${r.member.firstName} ${r.member.lastName} (${r.member.id})`,
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => (
                  <Badge variant={r.res.status === 'ready' ? 'success' : 'hold'}>
                    {r.res.status === 'ready' ? 'Ready on hold shelf' : 'Waiting in queue'}
                  </Badge>
                ),
              },
              {
                key: 'actions',
                label: 'Queue order',
                render: (r) => (
                  <div style={{ display: 'flex', gap: 6 }}>
                    {r.res.status === 'waiting' && (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={ArrowUp}
                          aria-label="Move up in queue"
                          onClick={() =>
                            dispatch({
                              type: 'REORDER_RESERVATION',
                              payload: { reservationId: r.res.id, direction: 'up' },
                            })
                          }
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={ArrowDown}
                          aria-label="Move down in queue"
                          onClick={() =>
                            dispatch({
                              type: 'REORDER_RESERVATION',
                              payload: { reservationId: r.res.id, direction: 'down' },
                            })
                          }
                        />
                      </>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        dispatch({ type: 'CANCEL_RESERVATION', payload: { reservationId: r.res.id } });
                        showToast({
                          title: 'Reservation cancelled',
                          type: 'info',
                          action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
                        });
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                ),
              },
            ]}
            empty={<EmptyState title="No active reservations" description="Reservations appear here when members request borrowed titles." />}
          />
        </>
      )}
    </div>
  );
}
