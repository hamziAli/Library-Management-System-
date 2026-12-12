import { addDays, differenceInCalendarDays, getDay, parseISO } from 'date-fns';
import { POLICY } from '../config/policy';
import { COPY } from '../config/microcopy';
import { formatShortDate, toISODate } from './schema';

/** Clean ISBN string by removing hyphens and spaces */
export function cleanISBN(raw = '') {
  return String(raw).replace(/[-\s]/g, '').toUpperCase();
}

/** Validate ISBN-10 or ISBN-13 checksum */
export function validateISBN(raw) {
  const s = cleanISBN(raw);
  if (!s) return { valid: false, reason: 'Enter an ISBN (10 or 13 digits).' };

  if (s.length === 13) {
    if (!/^\d{13}$/.test(s)) {
      return { valid: false, reason: 'A 13-digit ISBN can only contain numbers.' };
    }
    let sum = 0;
    for (let i = 0; i < 12; i += 1) {
      sum += Number(s[i]) * (i % 2 === 0 ? 1 : 3);
    }
    const check = (10 - (sum % 10)) % 10;
    if (check !== Number(s[12])) {
      return { valid: false, reason: COPY.isbnChecksumError };
    }
    return { valid: true, clean: s };
  }

  if (s.length === 10) {
    if (!/^\d{9}[\dX]$/.test(s)) {
      return { valid: false, reason: 'A 10-digit ISBN must be 9 digits plus a digit or X.' };
    }
    let sum = 0;
    for (let i = 0; i < 10; i += 1) {
      const val = s[i] === 'X' ? 10 : Number(s[i]);
      sum += val * (10 - i);
    }
    if (sum % 11 !== 0) {
      return { valid: false, reason: COPY.isbnChecksumError };
    }
    return { valid: true, clean: s };
  }

  return { valid: false, reason: 'ISBN must be 10 or 13 digits long.' };
}

/** Display ISBN in readable chunks (HP-STM) */
export function formatISBN(raw = '') {
  const s = cleanISBN(raw);
  if (s.length === 13) {
    return `${s.slice(0, 3)}-${s.slice(3, 4)}-${s.slice(4, 6)}-${s.slice(6, 12)}-${s.slice(12)}`;
  }
  if (s.length === 10) {
    return `${s.slice(0, 1)}-${s.slice(1, 4)}-${s.slice(4, 9)}-${s.slice(9)}`;
  }
  return raw;
}

/** R4: Fine calculation */
export function computeFine(loan, today = new Date()) {
  if (!loan) return { daysLate: 0, amount: 0, breakdown: '' };
  const compareDate = loan.returnedAt ? parseISO(loan.returnedAt) : today;
  const dueDate = parseISO(loan.dueAt);
  const daysLate = Math.max(0, differenceInCalendarDays(compareDate, dueDate));
  const amount = Math.min(POLICY.fineCapPerLoan, daysLate * POLICY.finePerDay);
  const breakdown =
    daysLate > 0 ? COPY.fineBreakdown(daysLate, amount, POLICY.fineCapPerLoan) : 'On time — no fine';
  return { daysLate, amount, breakdown };
}

/** R3: Due date calculation (skips Sunday -> Monday) */
export function computeDueDate(member, fromDate = new Date()) {
  const policy = POLICY.memberTypes[member?.type || 'student'] || POLICY.memberTypes.student;
  let due = addDays(fromDate, policy.loanDays);
  if (getDay(due) === 0) {
    due = addDays(due, 1);
  }
  return toISODate(due);
}

/** R1: Can member borrow? */
export function canBorrow(member, loans = [], booksMap = {}, today = new Date()) {
  if (!member) {
    return { eligible: false, reasons: ['Select a member first.'], activeLoans: [], overdueLoans: [], unpaidFines: 0, maxLoans: 0 };
  }

  const policy = POLICY.memberTypes[member.type] || POLICY.memberTypes.student;
  const memberLoans = loans.filter((l) => l.memberId === member.id);
  const activeLoans = memberLoans.filter((l) => !l.returnedAt);

  const overdueLoans = activeLoans
    .map((l) => ({ loan: l, ...computeFine(l, today) }))
    .filter((x) => x.daysLate > 0);

  const unpaidOnAccount = memberLoans
    .filter((l) => l.returnedAt && l.fine?.status === 'on_account')
    .reduce((acc, l) => acc + (l.fine?.amount || 0), 0);

  const accruedActiveFines = overdueLoans.reduce((acc, x) => acc + x.amount, 0);
  const unpaidFines = unpaidOnAccount + accruedActiveFines;

  const reasons = [];

  if (member.status === 'suspended') {
    reasons.push(`${member.firstName}'s account is currently suspended. Contact a senior librarian.`);
  }

  if (overdueLoans.length > 0) {
    const first = overdueLoans[0];
    const bookTitle = booksMap[first.loan.bookId]?.title || 'an overdue book';
    reasons.push(
      COPY.memberBlockedOverdue(
        member.firstName,
        overdueLoans.length,
        bookTitle,
        first.daysLate,
        first.amount
      )
    );
  }

  if (activeLoans.length >= policy.maxLoans) {
    reasons.push(COPY.memberAtLimit(member.firstName, activeLoans.length, policy.maxLoans));
  }

  if (unpaidOnAccount > POLICY.blockUnpaidFineThreshold) {
    reasons.push(
      `${member.firstName} has PKR ${unpaidOnAccount} in unpaid fines (limit PKR ${POLICY.blockUnpaidFineThreshold}). Settle fines before borrowing.`
    );
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    activeLoans,
    overdueLoans,
    unpaidFines,
    unpaidOnAccount,
    maxLoans: policy.maxLoans,
  };
}

/** R2: Can copy be issued to this member? */
export function canIssueCopy(copy, member, membersMap = {}) {
  if (!copy) {
    return { ok: false, reason: 'Select a valid book copy.' };
  }
  if (copy.status === 'available') {
    return { ok: true, reason: '' };
  }
  if (copy.status === 'on_hold') {
    if (member && copy.holdForMemberId === member.id) {
      return { ok: true, reason: '' };
    }
    const holder = membersMap[copy.holdForMemberId];
    const holderName = holder ? `${holder.firstName} ${holder.lastName}` : 'another member';
    return {
      ok: false,
      reason: COPY.copyHeld(holderName, formatShortDate(copy.holdUntil)),
    };
  }
  if (copy.status === 'on_loan') {
    return { ok: false, reason: 'This copy is currently on loan.' };
  }
  return { ok: false, reason: 'This copy is marked lost or unavailable.' };
}

/** R5: Can loan be renewed? */
export function canRenew(loan, member, reservations = [], today = new Date()) {
  if (!loan || loan.returnedAt) {
    return { ok: false, reason: 'Only active loans can be renewed.' };
  }
  const policy = POLICY.memberTypes[member?.type || 'student'] || POLICY.memberTypes.student;
  const { daysLate } = computeFine(loan, today);

  if (daysLate > 0) {
    return {
      ok: false,
      reason: `This book is ${daysLate} day${daysLate === 1 ? '' : 's'} overdue. Return it at the desk instead of renewing.`,
    };
  }

  const waiting = reservations.some(
    (r) => r.bookId === loan.bookId && r.status === 'waiting' && r.memberId !== loan.memberId
  );
  if (waiting) {
    return {
      ok: false,
      reason: COPY.renewBlockedReserved(formatShortDate(loan.dueAt)),
    };
  }

  if (loan.renewCount >= policy.maxRenewals) {
    return {
      ok: false,
      reason: `Maximum renewals reached (${policy.maxRenewals} of ${policy.maxRenewals}). Return the book by ${formatShortDate(loan.dueAt)}.`,
    };
  }

  return {
    ok: true,
    remaining: policy.maxRenewals - loan.renewCount,
    nextDueAt: computeDueDate(member, parseISO(loan.dueAt) > today ? parseISO(loan.dueAt) : today),
  };
}

/** R6: Can member reserve this book? */
export function canReserve(member, book, copies = [], loans = [], reservations = []) {
  if (!member || !book) return { ok: false, reason: 'Missing member or book.' };

  const bookCopies = copies.filter((c) => c.bookId === book.id);
  const hasAvailable = bookCopies.some((c) => c.status === 'available');
  if (hasAvailable) {
    return {
      ok: false,
      reason: `A copy is on the shelf (${book.shelf}, Floor ${book.floor}). No reservation needed.`,
    };
  }

  const alreadyBorrowed = loans.some(
    (l) => l.bookId === book.id && l.memberId === member.id && !l.returnedAt
  );
  if (alreadyBorrowed) {
    return { ok: false, reason: 'You already have this book on loan.' };
  }

  const alreadyReserved = reservations.some(
    (r) =>
      r.bookId === book.id &&
      r.memberId === member.id &&
      (r.status === 'waiting' || r.status === 'ready')
  );
  if (alreadyReserved) {
    return { ok: false, reason: 'You already have an active reservation for this title.' };
  }

  return { ok: true, reason: '' };
}

/** R7: Check waiting reservation when returning a copy */
export function getWaitingReservationOnReturn(bookId, reservations = []) {
  const waiting = reservations
    .filter((r) => r.bookId === bookId && r.status === 'waiting')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return waiting[0] || null;
}

/** R8: Can book be soft-deleted? */
export function canDeleteBook(book, copies = []) {
  if (!book) return { ok: false, reason: 'Book not found.' };
  const bookCopies = copies.filter((c) => c.bookId === book.id);
  const blocked = bookCopies.filter((c) => c.status === 'on_loan' || c.status === 'on_hold');
  if (blocked.length > 0) {
    return {
      ok: false,
      reason: `Cannot delete while ${blocked.length} ${blocked.length === 1 ? 'copy is' : 'copies are'} on loan or on hold.`,
    };
  }
  return { ok: true, reason: '' };
}

/** R9: Validate override reason */
export function validateOverride(reason = '') {
  const trimmed = reason.trim();
  if (trimmed.length < 5) {
    return { valid: false, reason: 'Enter a clear reason (at least 5 characters) for the audit log.' };
  }
  return { valid: true };
}
