import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import { addHours } from 'date-fns';
import { DEFAULT_SETTINGS, toISODate } from './schema';
import { createSeedData } from './seed';
import { computeDueDate, computeFine, cleanISBN } from './rules';
import { pushUndoEntry, takeUndoSnapshot } from './history';
import { POLICY } from '../config/policy';

const DATA_STORAGE_KEY = 'libranest_data_v1';
const SETTINGS_STORAGE_KEY = 'libranest_settings_v1';
const AUTH_STORAGE_KEY = 'libranest_auth_v1';

const StoreContext = createContext(null);

function loadInitialState() {
  let savedData = null;
  let savedSettings = null;
  let savedAuth = null;

  try {
    const rawData = localStorage.getItem(DATA_STORAGE_KEY);
    if (rawData) savedData = JSON.parse(rawData);
  } catch {
    savedData = null;
  }

  try {
    const rawSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (rawSettings) savedSettings = JSON.parse(rawSettings);
  } catch {
    savedSettings = null;
  }

  try {
    const rawAuth = localStorage.getItem(AUTH_STORAGE_KEY);
    if (rawAuth) savedAuth = JSON.parse(rawAuth);
  } catch {
    savedAuth = null;
  }

  const data = savedData && Array.isArray(savedData.books) ? savedData : createSeedData(new Date());

  return {
    ...data,
    settings: { ...DEFAULT_SETTINGS, ...(savedSettings || {}) },
    auth: savedAuth || null,
    undoStack: [],
    lastSavedAt: new Date().toISOString(),
    storageError: false,
    sessionCounts: { manualIssues: 0 },
  };
}

function addActivity(activities, entry) {
  return [
    {
      id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      at: new Date().toISOString(),
      ...entry,
    },
    ...activities,
  ].slice(0, 60);
}

function storeReducer(state, action) {
  switch (action.type) {
    case 'SIGN_IN': {
      return {
        ...state,
        auth: action.user,
      };
    }

    case 'SIGN_OUT': {
      return {
        ...state,
        auth: null,
      };
    }

    case 'UPDATE_SETTINGS': {
      const nextSettings = { ...state.settings, ...action.patch };
      return {
        ...state,
        settings: nextSettings,
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'RESET_SETTINGS': {
      const prevSettings = state.settings;
      return {
        ...state,
        settings: { ...DEFAULT_SETTINGS },
        undoStack: pushUndoEntry(state.undoStack, {
          id: `UNDO-${Date.now()}`,
          kind: 'settings',
          label: 'Reset settings to defaults',
          prevSettings,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'ISSUE_COPY': {
      const { copyId, bookId, memberId, dueAt, override, isManual } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const todayISO = toISODate(new Date());
      const member = state.members.find((m) => m.id === memberId);
      const book = state.books.find((b) => b.id === bookId);
      const computedDue = dueAt || computeDueDate(member, new Date());

      const nextCopies = state.copies.map((c) =>
        c.id === copyId
          ? { ...c, status: 'on_loan', holdForMemberId: null, holdUntil: null }
          : c
      );

      // Fulfil any ready reservation for this member + book
      const nextReservations = state.reservations.map((r) =>
        r.bookId === bookId && r.memberId === memberId && r.status === 'ready'
          ? { ...r, status: 'fulfilled' }
          : r
      );

      const newLoan = {
        id: `L-${Date.now().toString().slice(-6)}`,
        copyId,
        bookId,
        memberId,
        issuedAt: todayISO,
        dueAt: computedDue,
        returnedAt: null,
        renewCount: 0,
        fine: { amount: 0, status: 'none' },
        override: override || null,
      };

      const memberName = member ? `${member.firstName} ${member.lastName}` : memberId;
      const summary = `Issued ${book?.title || bookId} → ${memberName}`;

      return {
        ...state,
        copies: nextCopies,
        loans: [newLoan, ...state.loans],
        reservations: nextReservations,
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'issue',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        sessionCounts: {
          ...state.sessionCounts,
          manualIssues: state.sessionCounts.manualIssues + (isManual ? 1 : 0),
        },
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'RETURN_BATCH': {
      const { loanIds, fineHandling } = action.payload; // fineHandling: 'collected' | 'on_account'
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const today = new Date();
      const todayISO = toISODate(today);

      const returnedLoanSet = new Set(loanIds);
      const returnedCopyIds = new Set();

      const nextLoans = state.loans.map((l) => {
        if (!returnedLoanSet.has(l.id)) return l;
        returnedCopyIds.add(l.copyId);
        const { amount } = computeFine(l, today);
        return {
          ...l,
          returnedAt: todayISO,
          fine: {
            amount,
            status: amount > 0 ? fineHandling || 'collected' : 'none',
          },
        };
      });

      const nextCopies = state.copies.map((c) =>
        returnedCopyIds.has(c.id)
          ? { ...c, status: 'available', holdForMemberId: null, holdUntil: null }
          : c
      );

      const summary = `Returned ${loanIds.length} book${loanIds.length === 1 ? '' : 's'}`;

      return {
        ...state,
        copies: nextCopies,
        loans: nextLoans,
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'return',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'HOLD_COPY_FOR_RESERVATION': {
      const { copyId, reservationId } = action.payload;
      const now = new Date();
      const expiresAt = addHours(now, POLICY.reservationHoldHours);
      const res = state.reservations.find((r) => r.id === reservationId);
      if (!res) return state;

      const nextCopies = state.copies.map((c) =>
        c.id === copyId
          ? {
              ...c,
              status: 'on_hold',
              holdForMemberId: res.memberId,
              holdUntil: toISODate(expiresAt),
            }
          : c
      );
      const nextReservations = state.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              status: 'ready',
              readyAt: now.toISOString(),
              expiresAt: expiresAt.toISOString(),
            }
          : r
      );

      return {
        ...state,
        copies: nextCopies,
        reservations: nextReservations,
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'hold',
          summary: 'Placed returned copy on hold shelf',
          undoId: null,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'RELEASE_HOLD': {
      const { copyId } = action.payload;
      const copy = state.copies.find((c) => c.id === copyId);
      if (!copy) return state;
      const nextCopies = state.copies.map((c) =>
        c.id === copyId ? { ...c, status: 'available', holdForMemberId: null, holdUntil: null } : c
      );
      const nextReservations = state.reservations.map((r) =>
        r.bookId === copy.bookId && r.memberId === copy.holdForMemberId && r.status === 'ready'
          ? { ...r, status: 'cancelled' }
          : r
      );
      return {
        ...state,
        copies: nextCopies,
        reservations: nextReservations,
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'RENEW_LOAN': {
      const { loanId, nextDueAt } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const loan = state.loans.find((l) => l.id === loanId);
      const book = state.books.find((b) => b.id === loan?.bookId);

      const nextLoans = state.loans.map((l) =>
        l.id === loanId
          ? { ...l, dueAt: nextDueAt, renewCount: l.renewCount + 1 }
          : l
      );

      const summary = `Renewed ${book?.title || 'loan'}`;
      return {
        ...state,
        loans: nextLoans,
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || loan?.memberId || 'USER',
          type: 'renew',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'RESERVE_BOOK': {
      const { bookId, memberId } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const book = state.books.find((b) => b.id === bookId);

      const newRes = {
        id: `RES-${Date.now().toString().slice(-6)}`,
        bookId,
        memberId,
        createdAt: new Date().toISOString(),
        status: 'waiting',
        readyAt: null,
        expiresAt: null,
      };
      const summary = `Reserved ${book?.title || bookId}`;

      return {
        ...state,
        reservations: [...state.reservations, newRes],
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || memberId,
          type: 'reserve',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'CANCEL_RESERVATION': {
      const { reservationId } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const res = state.reservations.find((r) => r.id === reservationId);
      const nextReservations = state.reservations.map((r) =>
        r.id === reservationId ? { ...r, status: 'cancelled' } : r
      );
      const nextCopies =
        res?.status === 'ready'
          ? state.copies.map((c) =>
              c.bookId === res.bookId && c.holdForMemberId === res.memberId && c.status === 'on_hold'
                ? { ...c, status: 'available', holdForMemberId: null, holdUntil: null }
                : c
            )
          : state.copies;

      return {
        ...state,
        reservations: nextReservations,
        copies: nextCopies,
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: 'Cancelled reservation',
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'REORDER_RESERVATION': {
      const { reservationId, direction } = action.payload; // 'up' | 'down'
      const target = state.reservations.find((r) => r.id === reservationId);
      if (!target) return state;
      const waiting = state.reservations
        .filter((r) => r.bookId === target.bookId && r.status === 'waiting')
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      const idx = waiting.findIndex((r) => r.id === reservationId);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx < 0 || swapIdx < 0 || swapIdx >= waiting.length) return state;

      const a = waiting[idx];
      const b = waiting[swapIdx];
      const nextReservations = state.reservations.map((r) => {
        if (r.id === a.id) return { ...r, createdAt: b.createdAt };
        if (r.id === b.id) return { ...r, createdAt: a.createdAt };
        return r;
      });
      return { ...state, reservations: nextReservations, lastSavedAt: new Date().toISOString() };
    }

    case 'ADD_BOOK': {
      const { bookData, copiesCount } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const numId = state.books.length + 1200;
      const bookId = `B-${String(numId).padStart(5, '0')}`;
      const todayISO = toISODate(new Date());

      const newBook = {
        id: bookId,
        isbn: cleanISBN(bookData.isbn),
        title: bookData.title.trim(),
        authors: bookData.authors,
        category: bookData.category,
        publisher: bookData.publisher?.trim() || '',
        year: bookData.year ? Number(bookData.year) : null,
        language: bookData.language || 'en',
        pages: bookData.pages ? Number(bookData.pages) : null,
        description: bookData.description?.trim() || '',
        coverImage: bookData.coverImage || null,
        shelf: bookData.shelf.toUpperCase(),
        floor: Number(bookData.floor) || 1,
        createdAt: todayISO,
        updatedAt: todayISO,
        deletedAt: null,
      };

      const newCopies = [];
      for (let i = 1; i <= (copiesCount || 1); i += 1) {
        newCopies.push({
          id: `LN-${String(numId).padStart(5, '0')}-${i}`,
          bookId,
          copyNo: i,
          status: 'available',
          holdForMemberId: null,
          holdUntil: null,
        });
      }

      const summary = `Added ${newBook.title} (${newCopies.length} ${newCopies.length === 1 ? 'copy' : 'copies'})`;
      return {
        ...state,
        books: [newBook, ...state.books],
        copies: [...newCopies, ...state.copies],
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'add_book',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'ADD_COPIES': {
      const { bookId, count } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const existing = state.copies.filter((c) => c.bookId === bookId);
      const maxCopyNo = existing.reduce((m, c) => Math.max(m, c.copyNo), 0);
      const numPart = bookId.slice(2);
      const newCopies = [];
      for (let i = 1; i <= count; i += 1) {
        const copyNo = maxCopyNo + i;
        newCopies.push({
          id: `LN-${numPart}-${copyNo}`,
          bookId,
          copyNo,
          status: 'available',
          holdForMemberId: null,
          holdUntil: null,
        });
      }
      const book = state.books.find((b) => b.id === bookId);
      const summary = `Added ${count} copies to ${book?.title || bookId}`;
      return {
        ...state,
        copies: [...state.copies, ...newCopies],
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'add_book',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'EDIT_BOOK': {
      const { bookId, patch } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const todayISO = toISODate(new Date());

      const nextBooks = state.books.map((b) =>
        b.id === bookId ? { ...b, ...patch, isbn: cleanISBN(patch.isbn || b.isbn), updatedAt: todayISO } : b
      );
      const summary = `Updated ${patch.title || 'book details'}`;
      return {
        ...state,
        books: nextBooks,
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'edit_book',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'DELETE_BOOK': {
      const { bookId } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const book = state.books.find((b) => b.id === bookId);
      const nextBooks = state.books.map((b) =>
        b.id === bookId ? { ...b, deletedAt: new Date().toISOString() } : b
      );
      const summary = `Deleted ${book?.title || bookId}`;
      return {
        ...state,
        books: nextBooks,
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'delete',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'RESTORE_BOOK': {
      const { bookId } = action.payload;
      return {
        ...state,
        books: state.books.map((b) => (b.id === bookId ? { ...b, deletedAt: null } : b)),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'ADD_MEMBER': {
      const { memberData } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const prefix = memberData.type === 'faculty' ? 'F' : memberData.type === 'staff' ? 'S' : 'M';
      const num = 500 + state.members.length;
      const id = memberData.id || `${prefix}-${String(num).padStart(4, '0')}`;
      const newMember = {
        id,
        type: memberData.type || 'student',
        firstName: memberData.firstName.trim(),
        lastName: memberData.lastName.trim(),
        email: memberData.email.trim(),
        phone: memberData.phone?.trim() || '',
        programme: memberData.programme?.trim() || '',
        status: 'active',
        joinedAt: toISODate(new Date()),
        deletedAt: null,
      };
      const summary = `Added member ${newMember.firstName} ${newMember.lastName}`;
      return {
        ...state,
        members: [newMember, ...state.members],
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'add_member',
          summary,
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: summary,
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'EDIT_MEMBER': {
      const { memberId, patch } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const nextMembers = state.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m));
      return {
        ...state,
        members: nextMembers,
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: 'Updated member profile',
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'MARK_FINE_PAID': {
      const { loanId } = action.payload;
      const snapshot = takeUndoSnapshot(state);
      const undoId = `UNDO-${Date.now()}`;
      const nextLoans = state.loans.map((l) =>
        l.id === loanId ? { ...l, fine: { ...l.fine, status: 'collected' } } : l
      );
      return {
        ...state,
        loans: nextLoans,
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'fine',
          summary: 'Marked fine as paid',
          undoId,
        }),
        undoStack: pushUndoEntry(state.undoStack, {
          id: undoId,
          kind: 'data',
          label: 'Marked fine paid',
          snapshot,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'SEND_REMINDERS': {
      const { loanIds = [], memberNames = [] } = action.payload;
      const set = new Set([...state.remindedLoanIds, ...loanIds]);
      const summary =
        memberNames.length === 1
          ? `Reminder sent to ${memberNames[0]}`
          : `Reminders sent to ${memberNames.length} members`;
      return {
        ...state,
        remindedLoanIds: Array.from(set),
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'STAFF-01',
          type: 'reminder',
          summary,
          undoId: null,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'MARK_NOTIFICATIONS_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    }

    case 'MARK_TIP_SHOWN': {
      if (state.settings.tipsShown.includes(action.tipId)) return state;
      return {
        ...state,
        settings: {
          ...state.settings,
          tipsShown: [...state.settings.tipsShown, action.tipId],
        },
      };
    }

    case 'UNDO': {
      const idx = action.undoId
        ? state.undoStack.findIndex((u) => u.id === action.undoId)
        : 0;
      if (idx < 0 || !state.undoStack[idx]) return state;
      const entry = state.undoStack[idx];
      const remaining = state.undoStack.filter((_, i) => i !== idx);

      if (entry.kind === 'settings') {
        return {
          ...state,
          settings: entry.prevSettings,
          undoStack: remaining,
          lastSavedAt: new Date().toISOString(),
        };
      }

      return {
        ...state,
        ...entry.snapshot,
        undoStack: remaining,
        activities: addActivity(state.activities, {
          actorId: state.auth?.id || 'USER',
          type: 'undo',
          summary: `Undid: ${entry.label}`,
          undoId: null,
        }),
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'IMPORT_DATA': {
      const data = action.payload;
      return {
        ...state,
        books: data.books || state.books,
        copies: data.copies || state.copies,
        members: data.members || state.members,
        loans: data.loans || state.loans,
        reservations: data.reservations || state.reservations,
        activities: data.activities || state.activities,
        notifications: data.notifications || state.notifications,
        remindedLoanIds: data.remindedLoanIds || [],
        undoStack: [],
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'RESET_DEMO_DATA': {
      const fresh = createSeedData(new Date());
      return {
        ...state,
        ...fresh,
        undoStack: [],
        lastSavedAt: new Date().toISOString(),
      };
    }

    case 'SET_STORAGE_ERROR': {
      return { ...state, storageError: action.value };
    }

    default:
      return state;
  }
}

export function StoreProvider({ children, initialOverrides }) {
  const [state, dispatch] = useReducer(storeReducer, undefined, () => {
    const base = loadInitialState();
    return initialOverrides ? { ...base, ...initialOverrides } : base;
  });

  const saveTimerRef = useRef(null);

  // Sync DOM theme/a11y attributes immediately
  useEffect(() => {
    const root = document.documentElement;
    const { theme, textSize, density, highContrast, reduceMotion, underlineLinks } = state.settings;

    let resolvedTheme = theme;
    if (theme === 'system') {
      resolvedTheme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-text-size', textSize || 'md');
    root.setAttribute('data-density', density || 'comfortable');
    root.setAttribute('data-contrast', highContrast ? 'high' : 'normal');
    root.setAttribute('data-reduce-motion', reduceMotion ? 'true' : 'false');
    root.setAttribute('data-underline-links', underlineLinks ? 'true' : 'false');
  }, [state.settings]);

  // Persist data (debounced 300ms)
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      try {
        const dataToSave = {
          books: state.books,
          copies: state.copies,
          members: state.members,
          loans: state.loans,
          reservations: state.reservations,
          activities: state.activities,
          notifications: state.notifications,
          remindedLoanIds: state.remindedLoanIds,
        };
        localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(dataToSave));
        if (state.storageError) dispatch({ type: 'SET_STORAGE_ERROR', value: false });
      } catch {
        if (!state.storageError) dispatch({ type: 'SET_STORAGE_ERROR', value: true });
      }
    }, 300);
    return () => clearTimeout(saveTimerRef.current);
  }, [
    state.books,
    state.copies,
    state.members,
    state.loans,
    state.reservations,
    state.activities,
    state.notifications,
    state.remindedLoanIds,
    state.storageError,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state.settings));
    } catch {
      // handled by main storage error check
    }
  }, [state.settings]);

  useEffect(() => {
    try {
      if (state.auth) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state.auth));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [state.auth]);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
