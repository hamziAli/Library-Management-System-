import { differenceInCalendarDays, format, parseISO, subDays } from 'date-fns';
import { computeFine } from './rules';
import { toISODate } from './schema';

export function buildMaps(state) {
  const booksMap = {};
  for (const b of state.books) {
    if (!b.deletedAt) booksMap[b.id] = b;
  }
  const membersMap = {};
  for (const m of state.members) {
    if (!m.deletedAt) membersMap[m.id] = m;
  }
  const copiesByBook = {};
  const copiesMap = {};
  for (const c of state.copies) {
    copiesMap[c.id] = c;
    if (!copiesByBook[c.bookId]) copiesByBook[c.bookId] = [];
    copiesByBook[c.bookId].push(c);
  }
  return { booksMap, membersMap, copiesByBook, copiesMap };
}

export function getBookAvailability(bookId, copiesByBook, loans = []) {
  const list = copiesByBook[bookId] || [];
  const total = list.length;
  const available = list.filter((c) => c.status === 'available').length;
  const onLoan = list.filter((c) => c.status === 'on_loan').length;
  const onHold = list.filter((c) => c.status === 'on_hold').length;
  const activeLoans = loans
    .filter((l) => l.bookId === bookId && !l.returnedAt)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const nextDue = activeLoans[0]?.dueAt || null;

  return { total, available, onLoan, onHold, nextDue, copies: list };
}

export function getDashboardMetrics(state, today = new Date()) {
  const todayISO = toISODate(today);
  const { booksMap, membersMap } = buildMaps(state);
  const activeLoans = state.loans.filter((l) => !l.returnedAt);

  const overdueList = activeLoans
    .map((l) => ({
      loan: l,
      book: booksMap[l.bookId],
      member: membersMap[l.memberId],
      ...computeFine(l, today),
    }))
    .filter((x) => x.daysLate > 0 && x.book && x.member)
    .sort((a, b) => b.daysLate - a.daysLate);

  const dueTodayList = activeLoans.filter((l) => l.dueAt === todayISO);
  const readyReservations = state.reservations.filter((r) => r.status === 'ready');

  const activeBookIds = new Set(Object.keys(booksMap));
  const activeCopies = state.copies.filter((c) => activeBookIds.has(c.bookId));
  const availableCopies = activeCopies.filter((c) => c.status === 'available').length;

  // 7-day loans bar chart
  const weeklyChart = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = subDays(today, i);
    const iso = toISODate(day);
    const count = state.loans.filter((l) => l.issuedAt === iso).length;
    weeklyChart.push({
      day: format(day, 'EEE'),
      date: iso,
      loans: count,
    });
  }

  return {
    totalBooks: Object.keys(booksMap).length,
    totalCopies: activeCopies.length,
    availableCopies,
    onLoanCount: activeLoans.length,
    overdueCount: overdueList.length,
    dueTodayCount: dueTodayList.length,
    overdueList,
    dueTodayList,
    readyReservations,
    weeklyChart,
  };
}

export function getMemberStats(memberId, state, today = new Date()) {
  const memberLoans = state.loans.filter((l) => l.memberId === memberId);
  const activeLoans = memberLoans.filter((l) => !l.returnedAt);
  let overdueCount = 0;
  let accruedFine = 0;

  for (const l of activeLoans) {
    const { daysLate, amount } = computeFine(l, today);
    if (daysLate > 0) {
      overdueCount += 1;
      accruedFine += amount;
    }
  }

  const unpaidReturnedFine = memberLoans
    .filter((l) => l.returnedAt && l.fine?.status === 'on_account')
    .reduce((sum, l) => sum + (l.fine?.amount || 0), 0);

  return {
    activeCount: activeLoans.length,
    overdueCount,
    totalFine: accruedFine + unpaidReturnedFine,
    unpaidReturnedFine,
    historyCount: memberLoans.length,
    activeLoans,
    allLoans: memberLoans,
  };
}

export function getReservationQueuePosition(reservationId, bookId, reservations) {
  const waiting = reservations
    .filter((r) => r.bookId === bookId && r.status === 'waiting')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const idx = waiting.findIndex((r) => r.id === reservationId);
  return idx >= 0 ? idx + 1 : 1;
}

export function getTimeGreeting(date = new Date()) {
  const hr = date.getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getLoanProgress(loan, today = new Date()) {
  const start = parseISO(loan.issuedAt);
  const end = parseISO(loan.dueAt);
  const totalDays = Math.max(1, differenceInCalendarDays(end, start));
  const elapsed = Math.max(0, differenceInCalendarDays(today, start));
  const pct = Math.min(100, Math.round((elapsed / totalDays) * 100));
  const remaining = differenceInCalendarDays(end, today);
  return { totalDays, elapsed, pct, remaining };
}
