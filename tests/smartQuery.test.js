import { describe, expect, it } from 'vitest';
import { parseSmartQuery, findDidYouMean } from '../src/controller/smartQuery';
import { createSeedData } from '../src/model/seed';

describe('Smart Search natural language parser (Appendix B)', () => {
  const seed = createSeedData(new Date('2026-12-12T10:00:00Z'));

  it('parses availability and category phrases', () => {
    const p1 = parseSmartQuery('available fiction');
    expect(p1.filters.availability).toBe('available');
    expect(p1.filters.category).toBe('fiction');
    expect(p1.chips.length).toBe(2);

    const p2 = parseSmartQuery('on loan computing');
    expect(p2.filters.availability).toBe('on_loan');
    expect(p2.filters.category).toBe('computing');
  });

  it('parses author and year constraints', () => {
    const p1 = parseSmartQuery('fantasy by tolkien');
    expect(p1.filters.category).toBe('fiction');
    expect(p1.filters.author).toBe('tolkien');

    const p2 = parseSmartQuery('books about history after 2010');
    expect(p2.filters.category).toBe('history');
    expect(p2.filters.yearAfter).toBe(2010);

    const p3 = parseSmartQuery('science before 2000');
    expect(p3.filters.category).toBe('science');
    expect(p3.filters.yearBefore).toBe(2000);
  });

  it('parses urdu language & novels', () => {
    const p = parseSmartQuery('urdu novels');
    expect(p.filters.language).toBe('ur');
    expect(p.filters.category).toBe('urdu');
  });

  it('parses action intents (issue, return, overdue, due today, fines)', () => {
    const issue = parseSmartQuery('issue alchemist to hamza');
    expect(issue.intent).toEqual({ type: 'issue', bookTerm: 'alchemist', memberTerm: 'hamza' });

    const ret = parseSmartQuery('return LN-00231-2');
    expect(ret.intent).toEqual({ type: 'return', copyId: 'LN-00231-2' });

    expect(parseSmartQuery('overdue').intent).toEqual({ type: 'circulation_tab', tab: 'overdue' });
    expect(parseSmartQuery('due today').intent).toEqual({ type: 'circulation_tab', tab: 'active' });
    expect(parseSmartQuery('members with fines').intent).toEqual({ type: 'members_filter', filter: 'fines' });
  });

  it('suggests corrections for typos ("harry poter")', () => {
    const suggestion = findDidYouMean('harry poter', seed.books);
    expect(suggestion?.toLowerCase()).toContain('harry potter');
  });
});
