// Bilingual Intent & Entity Voice Assistant Engine (English + Urdu + Roman Urdu)
// HCI: PD-MM, PD-AGENT, HP-IND, L10N, NH6, NH9, IM-ERR
import { parseSmartQuery, levenshtein } from './smartQuery';
import { getBookAvailability, getDashboardMetrics, getMemberStats } from '../model/selectors';
import { canRenew, canReserve } from '../model/rules';
import { formatCurrency } from '../model/schema';

export const VOICE_EXAMPLES = {
  en: [
    'Where is Dune?',
    'How many books are overdue?',
    'Issue Alchemist to Hamza',
    'Open virtual shelves',
    'Show members with fines',
    'Make text larger',
  ],
  ur: [
    'ورچوئل شیلف کھولو',
    'کتنی کتابیں لیٹ ہیں؟',
    'اردو ناول تلاش کرو',
    'ڈیون کہاں رکھی ہے؟',
    'بڑا ٹیکسٹ کرو',
    'مدد کھولو',
  ],
};

function fuzzyMatchToken(word, target) {
  if (!word || !target || word.length < 3 || target.length < 3) return false;
  if (word === target) return true;
  if (word.length >= 4 && target.length >= 4) {
    return levenshtein(word, target) <= (word.length >= 7 ? 2 : 1);
  }
  return false;
}

function hasAnyKeyword(lower, text, keywords = []) {
  const words = lower.split(/[^a-z0-9-]+/).filter((w) => w.length >= 3);
  for (const kw of keywords) {
    if (/[\u0600-\u06FF]/.test(kw)) {
      if (text.includes(kw)) return true;
    } else if (kw.includes(' ')) {
      if (lower.includes(kw)) return true;
    } else if (
      new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(lower) ||
      words.some((w) => fuzzyMatchToken(w, kw))
    ) {
      return true;
    }
  }
  return false;
}

function stripPoliteNoise(text = '') {
  return text
    .replace(
      /\b(please|kindly|can you|could you|would you|hey|librabyte|tell me|show me|open|go to|take me to|find me|search for|look up|check if|check|is|are|the|a|an|for|in|on|available|availability|location|where|located|me|karo|kardo|kar do|kro|dikhao|dikha do|batao|kholo|khul|de do|chahiye)\b/gi,
      ' '
    )
    .replace(/(براہ کرم|مہربانی|مجھے|بتاؤ|بتائیں|دکھاؤ|دکھائیں|کھولو|کھولیں|کرو|کریں|کر دو|کہاں ہے|رکھی ہے|موجود ہے|کیا|کی|کے|کا|کو|میں|پر)/g, ' ')
    .replace(/[؟?!.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findBestBook(query = '', books = []) {
  const q = query.trim().toLowerCase();
  if (!q || q.length < 2) return null;

  let best = null;
  let bestScore = 0;

  for (const b of books) {
    if (b.deletedAt) continue;
    const titleLow = b.title.toLowerCase();
    const authorLow = b.authors.join(' ').toLowerCase();
    let score = 0;

    if (titleLow === q) score = 100;
    else if (titleLow.includes(q)) score = 75 + q.length;
    else if (q.includes(titleLow) && titleLow.length >= 4) score = 70;
    else if (authorLow.includes(q) && q.length >= 4) score = 55;
    else {
      // Token + fuzzy matching across words
      const qWords = q.split(/\s+/).filter((w) => w.length >= 3);
      const tWords = titleLow.split(/[^a-z0-9\u0600-\u06FF]+/).filter(Boolean);
      let hits = 0;
      for (const qw of qWords) {
        if (tWords.some((tw) => fuzzyMatchToken(qw, tw)) || authorLow.includes(qw)) {
          hits += 1;
        }
      }
      if (hits > 0 && qWords.length > 0) {
        score = Math.round((hits / qWords.length) * 60);
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = b;
    }
  }

  return bestScore >= 30 ? best : null;
}

export function findBestMember(query = '', members = []) {
  const q = query.trim().toLowerCase();
  if (!q || q.length < 2) return null;

  let best = null;
  let bestScore = 0;

  for (const m of members) {
    if (m.deletedAt) continue;
    const full = `${m.firstName} ${m.lastName}`.toLowerCase();
    const idLow = m.id.toLowerCase();
    let score = 0;

    if (idLow === q || full === q) score = 100;
    else if (full.includes(q)) score = 80;
    else {
      const qWords = q.split(/\s+/).filter((w) => w.length >= 3);
      for (const qw of qWords) {
        if (
          fuzzyMatchToken(qw, m.firstName.toLowerCase()) ||
          fuzzyMatchToken(qw, m.lastName.toLowerCase())
        ) {
          score += 45;
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }

  return bestScore >= 40 ? best : null;
}

export function parseVoiceCommand(
  rawTranscript = '',
  preferredLang = 'en',
  role = 'librarian',
  contextData = null
) {
  const text = rawTranscript.trim();
  const lower = text.toLowerCase();
  const isUrduInput = /[\u0600-\u06FF]/.test(text) || preferredLang === 'ur';

  if (!text) {
    return {
      action: null,
      replyEn: 'Please say or type a command.',
      replyUr: 'براہِ کرم کوئی کمانڈ بولیں یا لکھیں۔',
    };
  }

  // 0. Capabilities / What can you do
  if (
    hasAnyKeyword(lower, text, ['what can you do', 'capabilities', 'commands', 'تم کیا کر', 'کیا کر سکتے'])
  ) {
    return {
      action: null,
      replyEn:
        'I can open any screen, check book availability and shelves, issue or return books, check overdue counts or fines, renew/reserve loans, switch Dark mode, resize text, and toggle library ambience.',
      replyUr:
        'میں کوئی بھی صفحہ کھول سکتا ہوں، کتاب کی دستیابی اور شیلف بتا سکتا ہوں، کتاب جاری یا واپس کر سکتا ہوں، جرمانے چیک کر سکتا ہوں، اور ڈارک موڈ یا ٹیکسٹ سائز بدل سکتا ہوں۔',
    };
  }

  // 1. Auth / Sign out / Demo switch
  if (hasAnyKeyword(lower, text, ['sign out', 'log out', 'logout', 'لاگ آؤٹ', 'باہر نکلو'])) {
    return {
      action: { type: 'sign_out' },
      replyEn: 'Signing you out now.',
      replyUr: 'آپ کو سائن آؤٹ کیا جا رہا ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['demo librarian', 'librarian login', 'لائبریرین لاگ ان'])) {
    return {
      action: { type: 'demo_login', role: 'librarian' },
      replyEn: 'Signing in as Demo Librarian Ayesha.',
      replyUr: 'ڈیمو لائبریرین عائشہ کے طور پر لاگ ان کیا جا رہا ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['demo member', 'member login', 'ممبر لاگ ان'])) {
    return {
      action: { type: 'demo_login', role: 'member' },
      replyEn: 'Signing in as Demo Member Hamza.',
      replyUr: 'ڈیمو ممبر حمزہ کے طور پر لاگ ان کیا جا رہا ہے۔',
    };
  }

  // 2. Accessibility & Theme & Ambience
  if (
    hasAnyKeyword(lower, text, [
      'larger text',
      'text larger',
      'bigger text',
      'text bigger',
      'increase text',
      'large text',
      'zoom in',
      'بڑا ٹیکسٹ',
      'بڑا لکھا',
      'لکھائی بڑی',
    ])
  ) {
    return {
      action: { type: 'update_settings', patch: { textSize: 'lg' } },
      replyEn: 'Text size increased to Large.',
      replyUr: 'لکھائی کا سائز بڑا کر دیا گیا ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['extra large', 'xl text', 'بہت بڑا'])) {
    return {
      action: { type: 'update_settings', patch: { textSize: 'xl' } },
      replyEn: 'Text size set to Extra Large.',
      replyUr: 'لکھائی کا سائز سب سے بڑا کر دیا گیا ہے۔',
    };
  }

  if (
    hasAnyKeyword(lower, text, ['normal text', 'medium text', 'smaller text', 'reset text', 'عام ٹیکسٹ', 'چھوٹا ٹیکسٹ'])
  ) {
    return {
      action: { type: 'update_settings', patch: { textSize: 'md' } },
      replyEn: 'Text size set back to Medium.',
      replyUr: 'لکھائی کا سائز درمیانہ کر دیا گیا ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['high contrast', 'زیادہ کنٹراسٹ'])) {
    const turnOff = lower.includes('off') || text.includes('بند');
    return {
      action: { type: 'update_settings', patch: { highContrast: !turnOff } },
      replyEn: turnOff ? 'High contrast mode disabled.' : 'High contrast mode enabled.',
      replyUr: turnOff ? 'ہائی کنٹراسٹ بند کر دیا گیا ہے۔' : 'ہائی کنٹراسٹ آن کر دیا گیا ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['dark mode', 'dark theme', 'night mode', 'ڈارک', 'رات'])) {
    return {
      action: { type: 'update_settings', patch: { theme: 'dark' } },
      replyEn: 'Switched to Dark reading room theme.',
      replyUr: 'ڈارک تھیم فعال کر دی گئی ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['light mode', 'light theme', 'day mode', 'لائٹ', 'دن'])) {
    return {
      action: { type: 'update_settings', patch: { theme: 'light' } },
      replyEn: 'Switched to Light parchment theme.',
      replyUr: 'لائٹ تھیم فعال کر دی گئی ہے۔',
    };
  }

  if (
    hasAnyKeyword(lower, text, ['turn off sound', 'mute', 'stop sound', 'stop music', 'quiet', 'آواز بند', 'خاموش'])
  ) {
    return {
      action: { type: 'ambience', enabled: false },
      replyEn: 'Ambient library sound muted.',
      replyUr: 'لائبریری کی آواز بند کر دی گئی ہے۔',
    };
  }

  if (
    hasAnyKeyword(lower, text, ['turn on sound', 'play sound', 'play music', 'ambience', 'آواز چلاؤ', 'آواز آن'])
  ) {
    return {
      action: { type: 'ambience', enabled: true },
      replyEn: 'Soothing library ambience turned on.',
      replyUr: 'لائبریری کی پر سکون آواز چلا دی گئی ہے۔',
    };
  }

  // 3. Live Stats / Overdue / Fines queries
  if (
    hasAnyKeyword(lower, text, ['how many overdue', 'overdue books', 'late books', 'overdue', 'لیٹ', 'تاخیر'])
  ) {
    if (contextData) {
      const metrics = getDashboardMetrics(contextData, new Date());
      const top = metrics.overdueList[0];
      const extraEn = top ? ` Most overdue: ${top.book.title} (${top.daysLate} days late).` : '';
      const extraUr = top ? ` سب سے زیادہ تاخیر: ${top.book.title} (${top.daysLate} دن)۔` : '';
      return {
        action: role === 'librarian' ? { type: 'navigate', to: '/circulation/return?tab=overdue' } : null,
        replyEn: `There are currently ${metrics.overdueCount} overdue books and ${metrics.dueTodayCount} due today.${extraEn}`,
        replyUr: `اس وقت ${metrics.overdueCount} کتابیں لیٹ ہیں اور ${metrics.dueTodayCount} آج واپس ہونی ہیں۔${extraUr}`,
      };
    }
    return {
      action: role === 'librarian' ? { type: 'navigate', to: '/circulation/return?tab=overdue' } : null,
      replyEn: 'Opening overdue loans.',
      replyUr: 'تاخیر والی کتابوں کی فہرست کھولی جا رہی ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['members with fines', 'who has fines', 'unpaid fines', 'fines', 'جرمانہ', 'جرمانے'])) {
    if (role === 'librarian') {
      return {
        action: { type: 'navigate', to: '/members?filter=fines' },
        replyEn: 'Showing members with outstanding fines.',
        replyUr: 'جرمانے والے ممبرز کی فہرست دکھائی جا رہی ہے۔',
      };
    }
  }

  if (hasAnyKeyword(lower, text, ['how many books', 'total books', 'کتنی کتابیں'])) {
    if (contextData) {
      const metrics = getDashboardMetrics(contextData, new Date());
      return {
        action: null,
        replyEn: `The library has ${metrics.totalBooks.toLocaleString()} titles (${metrics.availableCopies.toLocaleString()} copies currently on shelves and ${metrics.onLoanCount} on loan).`,
        replyUr: `لائبریری میں کل ${metrics.totalBooks} کتابیں ہیں جن میں سے ${metrics.availableCopies} شیلف پر دستیاب ہیں۔`,
      };
    }
  }

  // 4. Virtual shelves
  if (
    hasAnyKeyword(lower, text, ['virtual shelf', 'virtual shelves', 'bookshelf', 'shelves', 'shelf', 'شیلف', 'الماری']) &&
    !hasAnyKeyword(lower, text, ['where is', 'kis shelf', 'کہاں'])
  ) {
    return {
      action: { type: 'navigate', to: '/shelves' },
      replyEn: 'Opening the 3D Virtual Library Shelves.',
      replyUr: 'تھری ڈی ورچوئل لائبریری شیلف کھولا جا رہا ہے۔',
    };
  }

  // 5. Add new book
  if (hasAnyKeyword(lower, text, ['add book', 'new book', 'add a book', 'نئی کتاب', 'کتاب شامل'])) {
    if (role === 'librarian') {
      return {
        action: { type: 'navigate', to: '/books/new' },
        replyEn: 'Opening the Add a Book form.',
        replyUr: 'نئی کتاب شامل کرنے کا فارم کھولا جا رہا ہے۔',
      };
    }
  }

  // 6. Issue book (English, Urdu, or Roman Urdu)
  if (
    lower.includes('issue ') ||
    lower.includes('lend ') ||
    lower.includes('borrow ') ||
    text.includes('جاری')
  ) {
    const parsed = parseSmartQuery(text);
    if (parsed.intent?.type === 'issue') {
      const book = contextData ? findBestBook(parsed.intent.bookTerm, contextData.books) : null;
      const member = contextData ? findBestMember(parsed.intent.memberTerm, contextData.members) : null;
      return {
        action: {
          type: 'smart_issue',
          bookTerm: book?.title || parsed.intent.bookTerm,
          memberTerm: member ? `${member.firstName} ${member.lastName}` : parsed.intent.memberTerm,
          bookId: book?.id,
          memberId: member?.id,
        },
        replyEn: `Opening Issue Wizard for ${book?.title || parsed.intent.bookTerm} → ${
          member ? `${member.firstName} ${member.lastName}` : parsed.intent.memberTerm
        }.`,
        replyUr: `${book?.title || parsed.intent.bookTerm} جاری کرنے کے لیے فارم کھولا جا رہا ہے۔`,
      };
    }
    if (role === 'librarian') {
      const remainder = stripPoliteNoise(text.replace(/issue|lend|جاری/gi, ' '));
      const book = contextData && remainder ? findBestBook(remainder, contextData.books) : null;
      const member = contextData && remainder ? findBestMember(remainder, contextData.members) : null;
      return {
        action: {
          type: 'smart_issue',
          bookTerm: book?.title || remainder,
          memberTerm: member ? `${member.firstName} ${member.lastName}` : '',
          bookId: book?.id,
          memberId: member?.id,
        },
        replyEn: book
          ? `Opening Issue Wizard with "${book.title}".`
          : 'Opening the Issue a Book wizard.',
        replyUr: 'کتاب جاری کرنے کا صفحہ کھولا جا رہا ہے۔',
      };
    }
  }

  // 7. Return book
  if (hasAnyKeyword(lower, text, ['return', 'واپس', 'واپسی'])) {
    if (role === 'librarian') {
      const barcodeMatch = text.match(/ln-[\w-]+/i);
      if (barcodeMatch) {
        return {
          action: { type: 'navigate', to: `/circulation/return?scan=${encodeURIComponent(barcodeMatch[0].toUpperCase())}` },
          replyEn: `Adding ${barcodeMatch[0].toUpperCase()} to the Return list.`,
          replyUr: `${barcodeMatch[0].toUpperCase()} واپسی کی فہرست میں شامل کیا جا رہا ہے۔`,
        };
      }
      return {
        action: { type: 'navigate', to: '/circulation/return' },
        replyEn: 'Opening Return Books.',
        replyUr: 'کتاب واپسی کا صفحہ کھولا جا رہا ہے۔',
      };
    }
  }

  // 8. Renew / Reserve (direct action for member or guide)
  if (hasAnyKeyword(lower, text, ['renew', 'توسیع'])) {
    const clean = stripPoliteNoise(text.replace(/renew|توسیع/gi, ' '));
    if (contextData && role === 'member') {
      const targetBook = findBestBook(clean, contextData.books);
      const loan = contextData.loans?.find(
        (l) => !l.returnedAt && (!targetBook || l.bookId === targetBook.id)
      );
      if (loan) {
        const book = contextData.books.find((b) => b.id === loan.bookId);
        const member = contextData.members.find((m) => m.id === loan.memberId);
        const check = canRenew(loan, member, contextData.reservations, new Date());
        if (check.ok) {
          return {
            action: { type: 'renew_loan', loanId: loan.id, nextDueAt: check.nextDueAt, bookTitle: book?.title },
            replyEn: `Renewed "${book?.title}".`,
            replyUr: `"${book?.title}" کی مدت بڑھا دی گئی ہے۔`,
          };
        }
        return {
          action: { type: 'navigate', to: '/my-library' },
          replyEn: check.reason,
          replyUr: check.reason,
        };
      }
    }
    return {
      action: { type: 'navigate', to: role === 'member' ? '/my-library' : '/circulation/return?tab=active' },
      replyEn: 'Opening active loans so you can renew.',
      replyUr: 'موجودہ کتابوں کا صفحہ کھولا جا رہا ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['reserve', 'hold', 'ریزرو'])) {
    const clean = stripPoliteNoise(text.replace(/reserve|hold|ریزرو/gi, ' '));
    if (contextData && clean) {
      const targetBook = findBestBook(clean, contextData.books);
      if (targetBook) {
        if (role === 'member' && contextData.currentMember) {
          const check = canReserve(
            contextData.currentMember,
            targetBook,
            contextData.copies,
            contextData.loans,
            contextData.reservations
          );
          if (check.ok) {
            return {
              action: { type: 'reserve_book', bookId: targetBook.id, bookTitle: targetBook.title },
              replyEn: `Reserved "${targetBook.title}" for you.`,
              replyUr: `"${targetBook.title}" آپ کے لیے ریزرو کر دی گئی ہے۔`,
            };
          }
          return {
            action: { type: 'navigate', to: `/books/${targetBook.id}` },
            replyEn: check.reason,
            replyUr: check.reason,
          };
        }
        return {
          action: { type: 'navigate', to: `/books/${targetBook.id}` },
          replyEn: `Opening "${targetBook.title}".`,
          replyUr: `"${targetBook.title}" کا صفحہ کھولا جا رہا ہے۔`,
        };
      }
    }
  }

  // 9. Navigation shortcuts
  if (
    hasAnyKeyword(lower, text, ['dashboard', 'home', 'my library', 'ڈیش بورڈ', 'میری لائبریری', 'ہوم'])
  ) {
    const dest = role === 'librarian' ? '/dashboard' : '/my-library';
    return {
      action: { type: 'navigate', to: dest },
      replyEn: role === 'librarian' ? 'Opening Librarian Dashboard.' : 'Opening My Library.',
      replyUr: role === 'librarian' ? 'لائبریرین ڈیش بورڈ کھولا جا رہا ہے۔' : 'میری لائبریری کھولی جا رہی ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['reservations', 'queue', 'ریزرویشن'])) {
    return {
      action: { type: 'navigate', to: role === 'librarian' ? '/circulation/return?tab=reservations' : '/my-library' },
      replyEn: 'Opening Reservations.',
      replyUr: 'ریزرویشنز کھولی جا رہی ہیں۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['members', 'member list', 'ممبرز', 'ارکان']) && !lower.includes('profile')) {
    if (role === 'librarian') {
      return {
        action: { type: 'navigate', to: '/members' },
        replyEn: 'Opening Members directory.',
        replyUr: 'ممبرز کی فہرست کھولی جا رہی ہے۔',
      };
    }
  }

  if (hasAnyKeyword(lower, text, ['help', 'guide', 'مدد', 'رہنمائی'])) {
    return {
      action: { type: 'navigate', to: '/help' },
      replyEn: 'Opening the Help Center.',
      replyUr: 'مدد کا مرکز کھولا جا رہا ہے۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['settings', 'preferences', 'سیٹنگ', 'ترتیبات'])) {
    return {
      action: { type: 'navigate', to: '/settings' },
      replyEn: 'Opening Settings and Accessibility.',
      replyUr: 'سیٹنگز اور رسائی کے اختیارات کھولے جا رہے ہیں۔',
    };
  }

  if (hasAnyKeyword(lower, text, ['read this page', 'where am i', 'صفحہ پڑھو', 'میں کہاں ہوں'])) {
    return {
      action: { type: 'read_page' },
      replyEn: 'Reading your current page summary.',
      replyUr: 'آپ اس وقت لائبریری سسٹم کے موجودہ صفحے پر ہیں۔',
    };
  }

  // 10. Specific Member lookup ("Open Sara Khan profile" / "Check Hamza")
  if (contextData && role === 'librarian') {
    const cleanedMember = stripPoliteNoise(text.replace(/profile|account|record|ریکارڈ|پروفائل/gi, ' '));
    const matchedMember = findBestMember(cleanedMember, contextData.members);
    if (matchedMember && (lower.includes('profile') || lower.includes('account') || text.includes('ریکارڈ') || text.includes('پروفائل') || cleanedMember.split(' ').length <= 2)) {
      const stats = getMemberStats(matchedMember.id, contextData, new Date());
      return {
        action: { type: 'navigate', to: `/members/${matchedMember.id}` },
        replyEn: `Opening ${matchedMember.firstName} ${matchedMember.lastName}'s profile: ${stats.activeCount} active loans, ${formatCurrency(stats.totalFine)} fines.`,
        replyUr: `${matchedMember.firstName} ${matchedMember.lastName} کا ریکارڈ: ${stats.activeCount} کتابیں جاری اور ${formatCurrency(stats.totalFine)} جرمانہ۔`,
      };
    }
  }

  // 11. Smart Book availability & location question ("Where is Dune?", "Is Clean Code available?")
  if (
    contextData &&
    (lower.includes('where') ||
      lower.includes('available') ||
      lower.includes('shelf') ||
      text.includes('کہاں') ||
      text.includes('دستیاب') ||
      text.includes('شیلف'))
  ) {
    const cleanedBook = stripPoliteNoise(text);
    const book = findBestBook(cleanedBook, contextData.books);
    if (book) {
      const copiesByBook = {};
      for (const c of contextData.copies || []) {
        if (!copiesByBook[c.bookId]) copiesByBook[c.bookId] = [];
        copiesByBook[c.bookId].push(c);
      }
      const avail = getBookAvailability(book.id, copiesByBook, contextData.loans || []);
      return {
        action: { type: 'navigate', to: `/books/${book.id}` },
        replyEn:
          avail.available > 0
            ? `${book.title} has ${avail.available} of ${avail.total} copies available on Shelf ${book.shelf}, Floor ${book.floor}.`
            : `${book.title} is currently all on loan (Shelf ${book.shelf}, Floor ${book.floor}).`,
        replyUr:
          avail.available > 0
            ? `${book.title} کی ${avail.available} کاپیاں شیلف ${book.shelf}، فلور ${book.floor} پر دستیاب ہیں۔`
            : `${book.title} کی تمام کاپیاں اس وقت جاری ہیں۔`,
      };
    }
  }

  // 12. Urdu novels / Smart catalogue search
  if (text.includes('اردو ناول') || text.includes('urdu novels')) {
    return {
      action: { type: 'search', query: 'urdu novels' },
      replyEn: 'Showing Urdu literature in the catalogue.',
      replyUr: 'کیٹلاگ میں اردو ناول دکھائے جا رہے ہیں۔',
    };
  }

  if (lower === 'open catalogue' || lower === 'go to catalogue' || lower === 'catalogue' || text === 'کیٹلاگ') {
    return {
      action: { type: 'navigate', to: '/catalogue' },
      replyEn: 'Opening the Library Catalogue.',
      replyUr: 'لائبریری کیٹلاگ کھولا جا رہا ہے۔',
    };
  }

  // Direct single-book match if user just said a book title ("Dune", "The Alchemist")
  if (contextData) {
    const cleaned = stripPoliteNoise(text);
    const directBook = findBestBook(cleaned || text, contextData.books);
    if (directBook) {
      return {
        action: { type: 'navigate', to: `/books/${directBook.id}` },
        replyEn: `Opening "${directBook.title}" on Shelf ${directBook.shelf}.`,
        replyUr: `"${directBook.title}" (شیلف ${directBook.shelf}) کھولی جا رہی ہے۔`,
      };
    }
  }

  // General catalogue search fallback
  const searchClean = stripPoliteNoise(text) || text;
  return {
    action: { type: 'search', query: searchClean },
    replyEn: `Searching the catalogue for "${searchClean}".`,
    replyUr: isUrduInput
      ? `کیٹلاگ میں "${searchClean}" تلاش کیا جا رہا ہے۔`
      : `Searching the catalogue for "${searchClean}".`,
  };
}

export function speakVoiceReply(text, lang = 'en', enabled = true) {
  if (!enabled || !text || typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'ur' ? 'ur-PK' : 'en-US';
    utter.rate = 0.96;

    const voices = window.speechSynthesis.getVoices?.() || [];
    const matched =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'ur' ? 'ur' : 'en')) || null;
    if (matched) utter.voice = matched;

    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on unsupported environments
  }
}
