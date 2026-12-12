import { describe, expect, it } from 'vitest';
import { parseVoiceCommand } from '../src/controller/voiceAssistant';
import { createSeedData } from '../src/model/seed';

describe('Bilingual Voice Assistant (English + Urdu + Live Entity Engine)', () => {
  const seed = createSeedData(new Date());

  it('handles conversational English navigation, accessibility, and smart issue with typo tolerance', () => {
    expect(parseVoiceCommand('Can you open virtual shelves please', 'en', 'librarian', seed).action).toEqual({
      type: 'navigate',
      to: '/shelves',
    });

    expect(parseVoiceCommand('Make text larger', 'en', 'librarian', seed).action).toEqual({
      type: 'update_settings',
      patch: { textSize: 'lg' },
    });

    // Typo tolerance: "alcamist" -> "The Alchemist"
    const issueRes = parseVoiceCommand('Issue alcamist to hamza', 'en', 'librarian', seed);
    expect(issueRes.action.type).toBe('smart_issue');
    expect(issueRes.action.bookId).toBe('B-00231');
    expect(issueRes.action.memberId).toBe('M-0042');

    expect(parseVoiceCommand('Turn off sound', 'en', 'member', seed).action).toEqual({
      type: 'ambience',
      enabled: false,
    });
  });

  it('answers live data questions about availability, shelf locations, overdue counts, and member profiles', () => {
    const duneRes = parseVoiceCommand('Where is Dune?', 'en', 'member', seed);
    expect(duneRes.action).toEqual({ type: 'navigate', to: '/books/B-00015' });
    expect(duneRes.replyEn).toContain('Shelf F-08');

    const overdueRes = parseVoiceCommand('How many books are overdue?', 'en', 'librarian', seed);
    expect(overdueRes.action).toEqual({ type: 'navigate', to: '/circulation/return?tab=overdue' });
    expect(overdueRes.replyEn).toMatch(/5 overdue/i);

    const saraRes = parseVoiceCommand("Open Sara Khan's profile", 'en', 'librarian', seed);
    expect(saraRes.action).toEqual({ type: 'navigate', to: '/members/M-0107' });
    expect(saraRes.replyEn).toContain('Sara Khan');
  });

  it('parses Urdu commands and returns Urdu replies accurately', () => {
    const shelfRes = parseVoiceCommand('ورچوئل شیلف کھولو', 'ur', 'librarian', seed);
    expect(shelfRes.action).toEqual({ type: 'navigate', to: '/shelves' });
    expect(shelfRes.replyUr).toContain('شیلف');

    const urduSearch = parseVoiceCommand('اردو ناول تلاش کرو', 'ur', 'member', seed);
    expect(urduSearch.action).toEqual({ type: 'search', query: 'urdu novels' });

    const textRes = parseVoiceCommand('بڑا ٹیکسٹ کرو', 'ur', 'member', seed);
    expect(textRes.action).toEqual({ type: 'update_settings', patch: { textSize: 'lg' } });

    const darkRes = parseVoiceCommand('ڈارک موڈ', 'ur', 'librarian', seed);
    expect(darkRes.action).toEqual({ type: 'update_settings', patch: { theme: 'dark' } });

    const overdueUr = parseVoiceCommand('کتنی کتابیں لیٹ ہیں؟', 'ur', 'librarian', seed);
    expect(overdueUr.replyUr).toContain('5 کتابیں لیٹ');
  });
});
