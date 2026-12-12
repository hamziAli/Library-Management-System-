// Smart Search & Smart Assist rule-based natural-language parser (§7.8 & Appendix B)

const CATEGORY_SYNONYMS = {
  fiction: 'fiction',
  fantasy: 'fiction',
  novel: 'fiction',
  novels: 'fiction',
  sci: 'fiction',
  science: 'science',
  physics: 'science',
  chemistry: 'science',
  biology: 'science',
  history: 'history',
  historical: 'history',
  computing: 'computing',
  computer: 'computing',
  programming: 'computing',
  software: 'computing',
  algorithms: 'computing',
  hci: 'computing',
  islamic: 'islamic',
  islam: 'islamic',
  seerah: 'islamic',
  urdu: 'urdu',
  business: 'business',
  startup: 'business',
  management: 'business',
  selfhelp: 'selfhelp',
  'self-help': 'selfhelp',
  habits: 'selfhelp',
};

export function levenshtein(a = '', b = '') {
  const s1 = a.toLowerCase();
  const s2 = b.toLowerCase();
  const m = s1.length;
  const n = s2.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function parseSmartQuery(raw = '') {
  const original = raw.trim();
  if (!original) {
    return {
      original: '',
      textQuery: '',
      filters: {},
      chips: [],
      intent: null,
    };
  }

  const lower = original.toLowerCase();

  // Check action intents: "issue <book> to <member>"
  const issueMatch = lower.match(/^issue\s+(.+?)\s+to\s+(.+)$/);
  if (issueMatch) {
    return {
      original,
      textQuery: original,
      filters: {},
      chips: [],
      intent: {
        type: 'issue',
        bookTerm: issueMatch[1].trim(),
        memberTerm: issueMatch[2].trim(),
      },
    };
  }

  // Check action intent: "return <barcode>"
  const returnMatch = lower.match(/^return\s+(ln-[\w-]+)$/i);
  if (returnMatch) {
    return {
      original,
      textQuery: original,
      filters: {},
      chips: [],
      intent: {
        type: 'return',
        copyId: returnMatch[1].toUpperCase(),
      },
    };
  }

  // Check member filter intents
  if (lower.includes('members with fines') || lower === 'fines') {
    return {
      original,
      textQuery: '',
      filters: {},
      chips: [],
      intent: { type: 'members_filter', filter: 'fines' },
    };
  }
  if (lower === 'overdue' || lower === 'due today') {
    return {
      original,
      textQuery: '',
      filters: {},
      chips: [],
      intent: { type: 'circulation_tab', tab: lower === 'overdue' ? 'overdue' : 'active' },
    };
  }

  let working = ` ${lower} `;
  const filters = {};
  const chips = [];

  // Availability keywords
  if (/\b(available|on shelf)\b/.test(working)) {
    filters.availability = 'available';
    chips.push({ key: 'availability', label: 'Status: Available', value: 'available' });
    working = working.replace(/\b(available|on shelf)\b/g, ' ');
  } else if (/\b(on loan|borrowed)\b/.test(working)) {
    filters.availability = 'on_loan';
    chips.push({ key: 'availability', label: 'Status: On loan', value: 'on_loan' });
    working = working.replace(/\b(on loan|borrowed)\b/g, ' ');
  }

  // Language
  if (/\burdu\b/.test(working)) {
    filters.language = 'ur';
    chips.push({ key: 'language', label: 'Language: Urdu', value: 'ur' });
  }

  // Year filters ("after 2010", "before 2000")
  const afterMatch = working.match(/\bafter\s+(\d{4})\b/);
  if (afterMatch) {
    filters.yearAfter = Number(afterMatch[1]);
    chips.push({ key: 'yearAfter', label: `After ${afterMatch[1]}`, value: filters.yearAfter });
    working = working.replace(afterMatch[0], ' ');
  }

  const beforeMatch = working.match(/\bbefore\s+(\d{4})\b/);
  if (beforeMatch) {
    filters.yearBefore = Number(beforeMatch[1]);
    chips.push({ key: 'yearBefore', label: `Before ${beforeMatch[1]}`, value: filters.yearBefore });
    working = working.replace(beforeMatch[0], ' ');
  }

  // Author ("by tolkien")
  const byMatch = working.match(/\bby\s+([a-z.\s]{2,30}?)(?=\s+(?:after|before|in|about|on|$))/);
  if (byMatch) {
    filters.author = byMatch[1].trim();
    chips.push({ key: 'author', label: `Author: ${capitalize(filters.author)}`, value: filters.author });
    working = working.replace(byMatch[0], ' ');
  }

  // "books about <topic>"
  working = working.replace(/\bbooks?\s+(about|on)\b/g, ' ');

  // Category detection
  const tokens = working.trim().split(/\s+/).filter(Boolean);
  const leftover = [];
  for (const tok of tokens) {
    if (!filters.category && CATEGORY_SYNONYMS[tok]) {
      const cat = CATEGORY_SYNONYMS[tok];
      filters.category = cat;
      chips.push({ key: 'category', label: `Category: ${capitalize(tok)}`, value: cat });
      // Keep non-category words if it's Urdu (e.g. "urdu novels" shouldn't keep "novels")
      if (tok === 'fantasy' || tok === 'sci') {
        // Keep nothing extra, category is Fiction
      }
    } else if (tok !== 'books' && tok !== 'book' && tok !== 'in' && tok !== 'the') {
      leftover.push(tok);
    }
  }

  return {
    original,
    textQuery: leftover.join(' ').trim(),
    filters,
    chips,
    intent: null,
  };
}

function capitalize(str = '') {
  return str
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

export function findDidYouMean(query = '', books = []) {
  const q = query.trim().toLowerCase();
  if (q.length < 4) return null;

  const words = q.split(/\s+/);
  const candidates = new Set();
  for (const b of books) {
    if (b.deletedAt) continue;
    candidates.add(b.title);
    for (const part of b.title.split(/\s+/)) {
      if (part.length >= 4) candidates.add(part.replace(/[^a-z0-9]/gi, ''));
    }
    for (const a of b.authors) {
      candidates.add(a);
    }
  }

  let best = null;
  let bestDist = 3;

  for (const cand of candidates) {
    const cLow = cand.toLowerCase();
    // Check full query against title/author
    const dFull = levenshtein(q, cLow.slice(0, q.length + 2));
    if (dFull > 0 && dFull < bestDist) {
      bestDist = dFull;
      best = cand;
    }
    // Check multi-word phrase like "harry poter" -> "harry potter"
    if (words.length >= 2) {
      const cWords = cLow.split(/\s+/);
      if (cWords.length >= words.length) {
        const slice = cWords.slice(0, words.length).join(' ');
        const dSlice = levenshtein(q, slice);
        if (dSlice > 0 && dSlice <= 2 && dSlice < bestDist) {
          bestDist = dSlice;
          best = cand.split(/\s+/).slice(0, words.length).join(' ');
        }
      }
    }
  }

  return best;
}
