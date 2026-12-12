import { format, formatDistanceToNowStrict, differenceInCalendarDays, parseISO } from 'date-fns';
import { BRAND } from '../config/brand';

export const DEFAULT_SETTINGS = {
  theme: 'light', // 'light' | 'dark' | 'system'
  textSize: 'md', // 'sm' | 'md' | 'lg' | 'xl'
  density: 'comfortable', // 'comfortable' | 'compact'
  highContrast: false,
  reduceMotion: false,
  sounds: false,
  underlineLinks: false,
  shortcutHints: true,
  shortcutsEnabled: true,
  dateFormat: 'medium', // 'medium' (25 Dec 2026) | 'numeric' (25/12/2026)
  sidebarCollapsed: false,
  tourCompleted: false,
  tipsShown: [],
  nameDisplay: 'first_last', // 'first_last' | 'last_first'
  catalogueView: 'grid', // 'grid' | 'list'
  voiceLanguage: 'en', // 'en' | 'ur'
  voiceSpeakReplies: true,
};

export function toISODate(date = new Date()) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(dateInput, dateFormat = 'medium') {
  if (!dateInput) return '—';
  const d = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '—';
  if (dateFormat === 'numeric') {
    return format(d, 'dd/MM/yyyy');
  }
  return format(d, 'EEE, d MMM yyyy');
}

export function formatShortDate(dateInput, dateFormat = 'medium') {
  if (!dateInput) return '—';
  const d = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '—';
  if (dateFormat === 'numeric') {
    return format(d, 'dd/MM/yyyy');
  }
  return format(d, 'd MMM yyyy');
}

export function formatRelativeDue(dueISO, today = new Date()) {
  if (!dueISO) return '';
  const due = typeof dueISO === 'string' ? parseISO(dueISO) : dueISO;
  const diff = differenceInCalendarDays(due, today);
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  if (diff > 1) return `in ${diff} days`;
  if (diff === -1) return '1 day overdue';
  return `${Math.abs(diff)} days overdue`;
}

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `${BRAND.currency} ${num.toLocaleString('en-PK')}`;
}

export function normalizeMemberId(raw) {
  if (!raw) return '';
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '');
  const match = cleaned.match(/^([MF])[-]?(\d{1,4})$/);
  if (match) {
    return `${match[1]}-${match[2].padStart(4, '0')}`;
  }
  return raw.trim();
}

export function formatMemberName(member, display = 'first_last') {
  if (!member) return '';
  if (display === 'last_first') {
    return `${member.lastName}, ${member.firstName}`;
  }
  return `${member.firstName} ${member.lastName}`;
}

export function getInitials(firstName = '', lastName = '') {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || '?';
}

export function formatRelativeTimestamp(iso) {
  if (!iso) return '';
  try {
    return formatDistanceToNowStrict(parseISO(iso), { addSuffix: true });
  } catch {
    return '';
  }
}
