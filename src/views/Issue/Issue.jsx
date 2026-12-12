// HCI: US-WIZ, PAT-WIZ, NO2, SH2, NH7, DF-SUB, SH8, HP-STM, NO1, NH5, NH9, DR-REC, SH4, SH6, IM-GULF, DF-TM, HP-GESTALT
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
  Printer,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useStore } from '../../model/store';
import { buildMaps, getBookAvailability, getMemberStats } from '../../model/selectors';
import {
  canBorrow,
  canIssueCopy,
  canReserve,
  computeDueDate,
  validateOverride,
} from '../../model/rules';
import { formatDate, formatRelativeDue, normalizeMemberId } from '../../model/schema';
import { POLICY } from '../../config/policy';
import { COPY } from '../../config/microcopy';
import { useToast } from '../../controller/useToast';
import { useBarcodeScanner } from '../../controller/scanner';
import { useStudy } from '../../controller/studyLogger';
import { PageHeader } from '../../layout/PageHeader';
import { Tabs } from '../../components/Tabs/Tabs';
import { Stepper } from '../../components/Stepper/Stepper';
import { Card } from '../../components/Card/Card';
import { Autocomplete } from '../../components/Autocomplete/Autocomplete';
import { LibraryCard } from '../../components/LibraryCard/LibraryCard';
import { BookCover } from '../../components/BookCover/BookCover';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { DatePicker } from '../../components/DatePicker/DatePicker';
import { Modal } from '../../components/Modal/Modal';
import { TextField } from '../../components/TextField/TextField';

const DRAFT_KEY = 'libranest_issue_draft_v1';

export function Issue({ openHelp }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const { logEvent } = useStudy();

  const { booksMap, membersMap, copiesByBook, copiesMap } = useMemo(() => buildMaps(state), [state]);

  const [step, setStep] = useState(0); // 0: Member, 1: Book, 2: Confirm
  const [memberQuery, setMemberQuery] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [bookQuery, setBookQuery] = useState('');
  const [selectedCopyId, setSelectedCopyId] = useState(null);
  const [dueDate, setDueDate] = useState('');
  const [printSlip, setPrintSlip] = useState(false);
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideError, setOverrideError] = useState('');
  const [activeOverride, setActiveOverride] = useState(null);
  const [draftBanner, setDraftBanner] = useState(null);
  const [usedScan, setUsedScan] = useState(false);

  const memberInputRef = useRef(null);
  const bookInputRef = useRef(null);

  // Pre-fill from URL params (e.g. Command Palette Smart Assist or Book Details)
  useEffect(() => {
    const pMember = searchParams.get('memberId');
    const pBook = searchParams.get('bookId');
    const pCopy = searchParams.get('copyId');

    if (pCopy && copiesMap[pCopy]) {
      setSelectedCopyId(pCopy);
    } else if (pBook && copiesByBook[pBook]) {
      const avail = copiesByBook[pBook].find((c) => c.status === 'available');
      if (avail) setSelectedCopyId(avail.id);
    }

    if (pMember && membersMap[pMember]) {
      setSelectedMemberId(pMember);
      const m = membersMap[pMember];
      setDueDate(computeDueDate(m, new Date()));
      if (pCopy || pBook) {
        setStep(2);
      } else {
        setStep(1);
      }
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, copiesMap, copiesByBook, membersMap, setSearchParams]);

  // Check interrupted draft on mount
  useEffect(() => {
    if (selectedMemberId) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
      if (saved?.memberId && membersMap[saved.memberId]) {
        setDraftBanner(saved);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save draft whenever user selects member/book
  useEffect(() => {
    if (selectedMemberId) {
      try {
        sessionStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ memberId: selectedMemberId, copyId: selectedCopyId, step })
        );
      } catch {
        // ignore
      }
    }
  }, [selectedMemberId, selectedCopyId, step]);

  const selectedMember = selectedMemberId ? membersMap[selectedMemberId] : null;
  const selectedCopy = selectedCopyId ? copiesMap[selectedCopyId] : null;
  const selectedBook = selectedCopy ? booksMap[selectedCopy.bookId] : null;

  const memberStats = useMemo(
    () => (selectedMember ? getMemberStats(selectedMember.id, state, new Date()) : null),
    [selectedMember, state]
  );

  const borrowStatus = useMemo(
    () =>
      selectedMember
        ? canBorrow(selectedMember, state.loans, booksMap, new Date())
        : null,
    [selectedMember, state.loans, booksMap]
  );

  const memberEligible = Boolean(borrowStatus?.eligible || activeOverride);

  // Compute circulation tab counts
  const overdueCount = useMemo(
    () => state.loans.filter((l) => !l.returnedAt && l.dueAt < new Date().toISOString().slice(0, 10)).length,
    [state.loans]
  );
  const reservationsCount = useMemo(
    () => state.reservations.filter((r) => r.status === 'waiting' || r.status === 'ready').length,
    [state.reservations]
  );

  const pickMember = useCallback(
    (member, viaScan = false) => {
      setSelectedMemberId(member.id);
      setMemberQuery(`${member.firstName} ${member.lastName} (${member.id})`);
      setActiveOverride(null);
      setDraftBanner(null);
      setDueDate(computeDueDate(member, new Date()));

      const status = canBorrow(member, state.loans, booksMap, new Date());
      if (viaScan && status.eligible) {
        setUsedScan(true);
        setStep(1);
        setTimeout(() => bookInputRef.current?.focus(), 40);
      } else if (!status.eligible) {
        logEvent('errors');
      }
    },
    [state.loans, booksMap, logEvent]
  );

  const pickCopy = useCallback(
    (copy, viaScan = false) => {
      const check = canIssueCopy(copy, selectedMember, membersMap);
      if (!check.ok) {
        showToast({ title: check.reason, type: 'warning' });
        logEvent('errors');
        return;
      }
      setSelectedCopyId(copy.id);
      const book = booksMap[copy.bookId];
      setBookQuery(book ? `${book.title} (${copy.id})` : copy.id);
      if (viaScan) {
        setUsedScan(true);
        setStep(2);
      }
    },
    [selectedMember, membersMap, booksMap, showToast, logEvent]
  );

  // Barcode scanner handler (expert fast path)
  const handleBarcodeScan = useCallback(
    (code) => {
      const clean = code.trim().toUpperCase();
      const normMember = normalizeMemberId(clean);

      // Member ID scan
      const matchedMember = state.members.find(
        (m) => !m.deletedAt && m.id.toUpperCase() === normMember
      );
      if (matchedMember) {
        pickMember(matchedMember, true);
        return;
      }

      // Copy barcode scan
      const matchedCopy = copiesMap[clean];
      if (matchedCopy) {
        if (!selectedMember) {
          showToast({ title: 'Scan or select the member card first.', type: 'info' });
          return;
        }
        pickCopy(matchedCopy, true);
        return;
      }

      // ISBN scan
      const matchedBook = state.books.find(
        (b) => !b.deletedAt && b.isbn === clean.replace(/-/g, '')
      );
      if (matchedBook) {
        const availCopy = (copiesByBook[matchedBook.id] || []).find(
          (c) => canIssueCopy(c, selectedMember, membersMap).ok
        );
        if (availCopy) {
          pickCopy(availCopy, true);
        } else {
          showToast({ title: `No copies of "${matchedBook.title}" are available to issue.`, type: 'warning' });
        }
        return;
      }

      showToast({ title: `Code "${code}" was not recognised as a member card or book barcode.`, type: 'error' });
      logEvent('errors');
    },
    [state.members, state.books, copiesMap, copiesByBook, selectedMember, membersMap, pickMember, pickCopy, showToast, logEvent]
  );

  useBarcodeScanner(handleBarcodeScan, true);

  // Autocomplete options for Step 1 (Members)
  const memberOptions = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const norm = normalizeMemberId(q).toLowerCase();
    return state.members
      .filter((m) => !m.deletedAt)
      .filter(
        (m) =>
          `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(norm) ||
          m.email.toLowerCase().includes(q)
      )
      .slice(0, 6)
      .map((m) => {
        const st = canBorrow(m, state.loans, booksMap, new Date());
        return {
          id: m.id,
          member: m,
          title: `${m.firstName} ${m.lastName}`,
          subtitle: `${m.id} · ${m.programme || m.type}`,
          right: st.eligible ? (
            <Badge variant="success">Eligible</Badge>
          ) : (
            <Badge variant="warning">Blocked</Badge>
          ),
        };
      });
  }, [memberQuery, state.members, state.loans, booksMap]);

  const recentMemberOptions = useMemo(() => {
    return state.members.slice(0, 4).map((m) => ({
      id: m.id,
      member: m,
      title: `${m.firstName} ${m.lastName}`,
      subtitle: `${m.id} · ${m.programme || m.type}`,
    }));
  }, [state.members]);

  // Autocomplete options for Step 2 (Books / Copies)
  const bookOptions = useMemo(() => {
    const q = bookQuery.trim().toLowerCase();
    if (q.length < 2) return [];

    // Direct barcode match
    if (copiesMap[q.toUpperCase()]) {
      const c = copiesMap[q.toUpperCase()];
      const b = booksMap[c.bookId];
      if (b) {
        return [
          {
            id: c.id,
            book: b,
            copy: c,
            title: `${b.title} — Copy ${c.copyNo}`,
            subtitle: `${c.id} · Shelf ${b.shelf}`,
            right:
              c.status === 'available' ? (
                <Badge variant="success">Available</Badge>
              ) : (
                <Badge variant="warning">{c.status.replace('_', ' ')}</Badge>
              ),
          },
        ];
      }
    }

    return state.books
      .filter((b) => !b.deletedAt)
      .filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.authors.some((a) => a.toLowerCase().includes(q)) ||
          b.isbn.includes(q.replace(/-/g, ''))
      )
      .map((b) => {
        const avail = getBookAvailability(b.id, copiesByBook, state.loans);
        const usableCopy =
          avail.copies.find((c) => canIssueCopy(c, selectedMember, membersMap).ok) || null;
        return {
          id: b.id,
          book: b,
          copy: usableCopy,
          avail,
          title: b.title,
          subtitle: `${b.authors.join(', ')} · Shelf ${b.shelf}`,
          right:
            avail.available > 0 ? (
              <Badge variant="success">{avail.available} available</Badge>
            ) : usableCopy ? (
              <Badge variant="hold">Held for {selectedMember?.firstName}</Badge>
            ) : (
              <Badge variant="info">All on loan</Badge>
            ),
        };
      })
      .sort((a, b) => Number(Boolean(b.copy)) - Number(Boolean(a.copy)))
      .slice(0, 6);
  }, [bookQuery, state.books, state.loans, copiesMap, copiesByBook, booksMap, selectedMember, membersMap]);

  const handleConfirmIssue = () => {
    if (!selectedMember || !selectedCopy || !selectedBook) return;
    if (!memberEligible) return;

    dispatch({
      type: 'ISSUE_COPY',
      payload: {
        copyId: selectedCopy.id,
        bookId: selectedBook.id,
        memberId: selectedMember.id,
        dueAt: dueDate || computeDueDate(selectedMember, new Date()),
        override: activeOverride,
        isManual: !usedScan,
      },
    });

    const latestUndoId = `UNDO-${Date.now()}`; // Toast uses Store undo stack top via callback
    const msg = COPY.issueSuccess(
      selectedBook.title,
      `${selectedMember.firstName} ${selectedMember.lastName}`,
      formatDate(dueDate, state.settings.dateFormat)
    );
    showToast({
      title: printSlip ? `${msg} (Slip queued)` : msg,
      type: 'success',
      undoId: state.undoStack[0]?.id || latestUndoId,
      action: {
        label: 'Undo',
        onClick: () => dispatch({ type: 'UNDO' }),
      },
    });

    // Reset wizard for the next student (SH4)
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    setStep(0);
    setSelectedMemberId(null);
    setMemberQuery('');
    setSelectedCopyId(null);
    setBookQuery('');
    setActiveOverride(null);
    setPrintSlip(false);
    setUsedScan(false);
    setTimeout(() => memberInputRef.current?.focus(), 40);
  };

  // Show Smart Assist tip after 3rd manual issue (US-ASSIST)
  const showShortcutTip =
    state.sessionCounts.manualIssues >= 3 &&
    !state.settings.tipsShown.includes('issue-shortcut-tip');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <Tabs
        ariaLabel="Circulation views"
        activeKey="issue"
        onChange={(key) => {
          if (key === 'return') navigate('/circulation/return');
          if (key === 'active') navigate('/circulation/return?tab=active');
          if (key === 'overdue') navigate('/circulation/return?tab=overdue');
          if (key === 'reservations') navigate('/circulation/return?tab=reservations');
        }}
        tabs={[
          { key: 'issue', label: 'Issue' },
          { key: 'return', label: 'Return' },
          { key: 'active', label: 'Active loans' },
          { key: 'overdue', label: 'Overdue', count: overdueCount },
          { key: 'reservations', label: 'Reservations', count: reservationsCount },
        ]}
      />

      <PageHeader
        title="Issue a book"
        subtitle="Guided 3-step checkout, or scan member card and book barcode for instant issue."
        breadcrumbs={[{ label: 'Circulation', to: '/circulation/issue' }, { label: 'Issue' }]}
        onHelp={() => openHelp?.('issue-book')}
        actions={
          <span className="scan-pulse" title="Barcode scanner is active">
            <span className="scan-pulse-dot" aria-hidden="true" />
            Ready to scan
          </span>
        }
      />

      {/* Draft recovery banner (lapse prevention) */}
      {draftBanner && (
        <div
          role="status"
          style={{
            padding: 'var(--space-3) var(--space-4)',
            background: 'var(--color-info-50)',
            border: '1px solid var(--color-info-600)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 'var(--space-2)',
          }}
        >
          <span style={{ fontSize: 'var(--text-sm)' }}>
            {COPY.interruptedDraft(
              `${membersMap[draftBanner.memberId]?.firstName} ${membersMap[draftBanner.memberId]?.lastName}`
            )}
          </span>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <Button
              size="sm"
              onClick={() => {
                setSelectedMemberId(draftBanner.memberId);
                if (draftBanner.copyId) setSelectedCopyId(draftBanner.copyId);
                setDueDate(computeDueDate(membersMap[draftBanner.memberId], new Date()));
                setStep(draftBanner.step || 1);
                setDraftBanner(null);
              }}
            >
              Resume
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                sessionStorage.removeItem(DRAFT_KEY);
                setDraftBanner(null);
              }}
            >
              Discard
            </Button>
          </div>
        </div>
      )}

      {/* Smart Assist Tip */}
      {showShortcutTip && (
        <div
          style={{
            padding: 'var(--space-3) var(--space-4)',
            background: 'var(--color-primary-50)',
            border: '1px solid var(--color-primary-600)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-3)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)' }}>
            <Lightbulb size={18} style={{ color: 'var(--color-primary-600)' }} aria-hidden="true" />
            <span>
              <strong>Tip:</strong> Press <kbd>I</kbd> from anywhere to start an issue, or scan the card directly.
            </span>
          </span>
          <Button
            size="sm"
            variant="ghost"
            icon={X}
            onClick={() => dispatch({ type: 'MARK_TIP_SHOWN', tipId: 'issue-shortcut-tip' })}
          >
            Dismiss
          </Button>
        </div>
      )}

      <Stepper
        currentIndex={step}
        onStepClick={(idx) => setStep(idx)}
        steps={[
          {
            label: 'Member',
            summary: selectedMember ? `${selectedMember.firstName} ${selectedMember.lastName}` : undefined,
          },
          { label: 'Book', summary: selectedBook ? selectedBook.title : undefined },
          { label: 'Confirm' },
        ]}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-5)', alignItems: 'start' }}>
        {/* Left Main Wizard Step */}
        <Card style={{ gridColumn: 'span 1' }}>
          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <h2 className="display-h2">Step 1 · Who is borrowing?</h2>
              <Autocomplete
                inputRef={memberInputRef}
                focusOnMount
                scanTarget
                label="Scan library card or search member"
                placeholder="Scan M-0042 or type name, ID, or email…"
                value={memberQuery}
                onChange={(val) => {
                  setMemberQuery(val);
                  if (!val) {
                    setSelectedMemberId(null);
                    setActiveOverride(null);
                  }
                }}
                options={memberOptions}
                recentOptions={recentMemberOptions}
                onSelect={(opt) => pickMember(opt.member, false)}
              />

              {selectedMember && borrowStatus && !borrowStatus.eligible && !activeOverride && (
                <div
                  role="alert"
                  style={{
                    padding: 'var(--space-4)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-warning-50)',
                    border: '1.5px solid var(--color-warning-600)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-3)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                    <AlertTriangle size={20} style={{ color: 'var(--color-warning-600)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                        Borrowing paused for {selectedMember.firstName}
                      </div>
                      <ul style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-sm)' }}>
                        {borrowStatus.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    {borrowStatus.overdueLoans[0] && (
                      <Button
                        size="sm"
                        onClick={() =>
                          navigate(
                            `/circulation/return?scan=${encodeURIComponent(
                              borrowStatus.overdueLoans[0].loan.copyId
                            )}`
                          )
                        }
                      >
                        Go to return
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={ShieldAlert}
                      onClick={() => setOverrideModalOpen(true)}
                    >
                      Override…
                    </Button>
                  </div>
                </div>
              )}

              {activeOverride && (
                <div
                  style={{
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-info-50)',
                    border: '1px solid var(--color-info-600)',
                    fontSize: 'var(--text-sm)',
                  }}
                >
                  <strong>Override active:</strong> {activeOverride.reason}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
                <Button
                  disabled={!selectedMember || !memberEligible}
                  disabledReason={
                    !selectedMember
                      ? 'Select a member first'
                      : 'Resolve the member block or enter an override reason'
                  }
                  iconRight={ArrowRight}
                  onClick={() => {
                    setStep(1);
                    setTimeout(() => bookInputRef.current?.focus(), 40);
                  }}
                >
                  Next: Choose book
                </Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <h2 className="display-h2">Step 2 · Which book?</h2>
              <Autocomplete
                inputRef={bookInputRef}
                focusOnMount
                scanTarget
                label="Scan barcode or search title / ISBN"
                placeholder="Scan LN-00231-1 or type book title…"
                value={bookQuery}
                onChange={(val) => {
                  setBookQuery(val);
                  if (!val) setSelectedCopyId(null);
                }}
                options={bookOptions}
                onSelect={(opt) => {
                  if (opt.copy) {
                    pickCopy(opt.copy, false);
                  } else if (opt.book) {
                    // Offer reservation if all copies are on loan
                    const resCheck = canReserve(
                      selectedMember,
                      opt.book,
                      state.copies,
                      state.loans,
                      state.reservations
                    );
                    if (resCheck.ok) {
                      dispatch({
                        type: 'RESERVE_BOOK',
                        payload: { bookId: opt.book.id, memberId: selectedMember.id },
                      });
                      showToast({
                        title: `Reserved "${opt.book.title}" for ${selectedMember.firstName}`,
                        type: 'success',
                      });
                    } else {
                      showToast({ title: resCheck.reason, type: 'warning' });
                    }
                  }
                }}
              />

              {selectedBook && selectedCopy && (
                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-primary-600)',
                    background: 'var(--color-primary-50)',
                    alignItems: 'center',
                  }}
                >
                  <BookCover book={selectedBook} size="sm" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{selectedBook.title}</div>
                    <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {selectedBook.authors.join(', ')} · Copy {selectedCopy.copyNo} ({selectedCopy.id}) · Shelf {selectedBook.shelf}
                    </div>
                  </div>
                  <Badge variant="success">Ready</Badge>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
                <Button variant="secondary" icon={ArrowLeft} onClick={() => setStep(0)}>
                  Back
                </Button>
                <Button
                  disabled={!selectedCopy}
                  disabledReason="Select an available book copy first"
                  iconRight={ArrowRight}
                  onClick={() => setStep(2)}
                >
                  Next: Confirm
                </Button>
              </div>
            </div>
          )}

          {step === 2 && selectedMember && selectedBook && selectedCopy && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmIssue();
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
            >
              <h2 className="display-h2">Step 3 · Confirm issue</h2>
              <p style={{ fontSize: 'var(--text-md)' }}>
                Issue <strong>{selectedBook.title}</strong> (Copy {selectedCopy.copyNo},{' '}
                <span className="tabular-nums">{selectedCopy.id}</span>) to{' '}
                <strong>
                  {selectedMember.firstName} {selectedMember.lastName}
                </strong>
                ?
              </p>

              <DatePicker
                label="Due date"
                value={dueDate}
                onChange={setDueDate}
                hint={`Policy: ${POLICY.memberTypes[selectedMember.type]?.label} · ${POLICY.memberTypes[selectedMember.type]?.loanDays} days · PKR ${POLICY.finePerDay}/day late`}
              />

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={printSlip}
                  onChange={(e) => setPrintSlip(e.target.checked)}
                />
                <Printer size={16} aria-hidden="true" />
                <span>Print issue slip (simulated)</span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-2)', flexWrap: 'wrap', marginTop: 'var(--space-2)' }}>
                <Button variant="secondary" icon={ArrowLeft} onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="submit" icon={Check} size="lg">
                  Issue to {selectedMember.firstName} {selectedMember.lastName}
                </Button>
              </div>
            </form>
          )}
        </Card>

        {/* Persistent Summary Sidebar (SH8, HP-STM) */}
        <Card>
          <h2 className="display-h2" style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>
            Issue summary
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {selectedMember ? (
              <LibraryCard member={selectedMember} stats={memberStats} compact />
            ) : (
              <div className="muted" style={{ fontSize: 'var(--text-sm)', padding: 'var(--space-3)', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                Member: Not selected yet
              </div>
            )}

            <div style={{ fontSize: 'var(--text-sm)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div>
                <span className="muted">Book: </span>
                <strong>{selectedBook ? `${selectedBook.title} (${selectedCopy?.id})` : '—'}</strong>
              </div>
              <div>
                <span className="muted">Due date: </span>
                <strong>
                  {dueDate
                    ? `${formatDate(dueDate, state.settings.dateFormat)} (${formatRelativeDue(dueDate)})`
                    : '—'}
                </strong>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Override Reason Modal */}
      <Modal
        open={overrideModalOpen}
        onClose={() => setOverrideModalOpen(false)}
        title={`Override block for ${selectedMember?.firstName || 'member'}?`}
        footer={
          <>
            <Button variant="secondary" data-safe-focus="true" onClick={() => setOverrideModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const v = validateOverride(overrideReason);
                if (!v.valid) {
                  setOverrideError(v.reason);
                  return;
                }
                setActiveOverride({
                  reason: overrideReason.trim(),
                  by: state.auth?.id || 'STAFF-01',
                  at: new Date().toISOString(),
                });
                setOverrideModalOpen(false);
                setOverrideReason('');
                setOverrideError('');
              }}
            >
              Confirm override
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
            This override is recorded in the circulation audit log.
          </p>
          <TextField
            label="Reason for override"
            required
            placeholder="e.g. Approved by Head Librarian for exam prep"
            value={overrideReason}
            onChange={(e) => {
              setOverrideReason(e.target.value);
              setOverrideError('');
            }}
            error={overrideError}
          />
        </div>
      </Modal>
    </div>
  );
}
