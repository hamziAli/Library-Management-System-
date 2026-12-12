import { describe, expect, it } from 'vitest';
import {
  validateISBN,
  formatISBN,
  canBorrow,
  canIssueCopy,
  computeDueDate,
  computeFine,
  canRenew,
  canReserve,
  getWaitingReservationOnReturn,
  canDeleteBook,
  validateOverride,
} from '../src/model/rules';
import { createSeedData } from '../src/model/seed';

describe('Business Rules R1–R9 & ISBN validation', () => {
  const fixedToday = new Date('2026-12-12T10:00:00Z');
  const seed = createSeedData(fixedToday);
  const booksMap = Object.fromEntries(seed.books.map((b) => [b.id, b]));
  const membersMap = Object.fromEntries(seed.members.map((m) => [m.id, m]));

  it('validates ISBN-13 and ISBN-10 checksums accurately', () => {
    expect(validateISBN('978-0-06-231500-7').valid).toBe(true);
    expect(validateISBN('978-0-06-231500-8').valid).toBe(false);
    expect(validateISBN('0-13-235088-2').valid).toBe(true);
    expect(validateISBN('0-13-235088-3').valid).toBe(false);
    expect(formatISBN('9780062315007')).toBe('978-0-06-231500-7');
  });

  it('R1 canBorrow passes for Hamza (M-0042) and fails for Sara (M-0107, overdue) & Zainab (M-0205, at limit)', () => {
    const hamza = membersMap['M-0042'];
    const sara = membersMap['M-0107'];
    const zainab = membersMap['M-0205'];

    expect(canBorrow(hamza, seed.loans, booksMap, fixedToday).eligible).toBe(true);

    const saraRes = canBorrow(sara, seed.loans, booksMap, fixedToday);
    expect(saraRes.eligible).toBe(false);
    expect(saraRes.reasons[0]).toMatch(/overdue/i);

    const zainabRes = canBorrow(zainab, seed.loans, booksMap, fixedToday);
    expect(zainabRes.eligible).toBe(false);
    expect(zainabRes.reasons[0]).toMatch(/3 of 3/i);
  });

  it('R2 canIssueCopy allows available copies and holds only for matching member', () => {
    const hamza = membersMap['M-0042'];
    const hina = membersMap['M-0115'];
    const availCopy = seed.copies.find((c) => c.id === 'LN-00231-1');
    const heldCopy = seed.copies.find((c) => c.id === 'LN-00231-3');

    expect(canIssueCopy(availCopy, hamza, membersMap).ok).toBe(true);
    expect(canIssueCopy(heldCopy, hina, membersMap).ok).toBe(true);
    expect(canIssueCopy(heldCopy, hamza, membersMap).ok).toBe(false);
  });

  it('R3 computeDueDate respects member loan period and skips Sunday -> Monday', () => {
    const hamza = membersMap['M-0042']; // 14 days
    // 2026-12-13 is Sunday, +14 days = Sunday 2026-12-27 -> should shift to Monday 2026-12-28
    const sunday = new Date('2026-12-13T10:00:00Z');
    expect(computeDueDate(hamza, sunday)).toBe('2026-12-28');

    const faculty = membersMap['F-0009']; // 30 days
    const sat = new Date('2026-12-12T10:00:00Z');
    expect(computeDueDate(faculty, sat)).toBe('2027-01-11');
  });

  it('R4 computeFine calculates PKR 10/day capped at PKR 500', () => {
    const saraLoan = seed.loans.find((l) => l.memberId === 'M-0107' && l.bookId === 'B-00012');
    const fine = computeFine(saraLoan, fixedToday);
    expect(fine.daysLate).toBe(6);
    expect(fine.amount).toBe(60);

    const hugeOverdue = { dueAt: '2026-01-01', returnedAt: null };
    expect(computeFine(hugeOverdue, fixedToday).amount).toBe(500);
  });

  it('R5 canRenew allows eligible loan and blocks overdue or reserved loans', () => {
    const hamza = membersMap['M-0042'];
    const duneLoan = seed.loans.find((l) => l.memberId === 'M-0042' && l.bookId === 'B-00015');
    expect(canRenew(duneLoan, hamza, seed.reservations, fixedToday).ok).toBe(true);

    const sara = membersMap['M-0107'];
    const saraOverdue = seed.loans.find((l) => l.memberId === 'M-0107' && l.bookId === 'B-00012');
    expect(canRenew(saraOverdue, sara, seed.reservations, fixedToday).ok).toBe(false);

    const withWaitingRes = [...seed.reservations, { id: 'R99', bookId: 'B-00015', memberId: 'M-0311', status: 'waiting' }];
    expect(canRenew(duneLoan, hamza, withWaitingRes, fixedToday).ok).toBe(false);
  });

  it('R6 canReserve blocks when copies are available and allows when all copies unavailable', () => {
    const hamza = membersMap['M-0042'];
    const pride = booksMap['B-00020']; // has available copies
    const atomic = booksMap['B-00018']; // 0 available

    expect(canReserve(hamza, pride, seed.copies, seed.loans, seed.reservations).ok).toBe(false);
    expect(canReserve(hamza, atomic, seed.copies, seed.loans, seed.reservations).ok).toBe(true);
  });

  it('R7 getWaitingReservationOnReturn finds earliest waiting reservation', () => {
    const resList = [
      { id: 'R2', bookId: 'B-00018', status: 'waiting', createdAt: '2026-12-10T10:00:00Z' },
      { id: 'R1', bookId: 'B-00018', status: 'waiting', createdAt: '2026-12-09T10:00:00Z' },
    ];
    expect(getWaitingReservationOnReturn('B-00018', resList)?.id).toBe('R1');
    expect(getWaitingReservationOnReturn('B-00020', resList)).toBeNull();
  });

  it('R8 canDeleteBook blocks if any copy is on loan or on hold', () => {
    const alchemist = booksMap['B-00231'];
    const cleanCode = booksMap['B-00022']; // all 3 copies available
    expect(canDeleteBook(alchemist, seed.copies).ok).toBe(false);
    expect(canDeleteBook(cleanCode, seed.copies).ok).toBe(true);
  });

  it('R9 validateOverride requires at least 5 characters', () => {
    expect(validateOverride('ok').valid).toBe(false);
    expect(validateOverride('Dean approval').valid).toBe(true);
  });
});
