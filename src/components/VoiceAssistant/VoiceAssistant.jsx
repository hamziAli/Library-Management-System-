// HCI: PD-MM, HP-IND, L10N, PD-AGENT, US-ASSIST, NH6
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Send, Volume2, VolumeX, X } from 'lucide-react';
import { useStore } from '../../model/store';
import { DEMO_ACCOUNTS } from '../../config/demo';
import { useToast } from '../../controller/useToast';
import { useAmbientSound } from '../../controller/ambientAudio';
import {
  VOICE_EXAMPLES,
  parseVoiceCommand,
  speakVoiceReply,
} from '../../controller/voiceAssistant';
import { Button, IconButton } from '../Button/Button';
import { Chip } from '../Badge/Badge';
import './VoiceAssistant.css';

export function VoiceAssistant({ open, onClose }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { enabled: ambientEnabled, toggleAmbience, playWelcomeChime } = useAmbientSound();

  const lang = state.settings.voiceLanguage || 'en';
  const speakReplies = state.settings.voiceSpeakReplies ?? true;
  const role = state.auth?.role || 'librarian';

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const recognitionRef = useRef(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  useEffect(() => {
    if (!open) {
      recognitionRef.current?.stop?.();
      setListening(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const executeCommand = useCallback(
    (rawText) => {
      const currentMember =
        role === 'member' ? state.members.find((m) => m.id === state.auth?.id) : null;

      const result = parseVoiceCommand(rawText, lang, role, {
        books: state.books,
        copies: state.copies,
        members: state.members,
        loans: state.loans,
        reservations: state.reservations,
        currentMember,
      });

      const replyText = lang === 'ur' ? result.replyUr : result.replyEn;
      setReply(replyText);
      speakVoiceReply(replyText, lang, speakReplies);

      const act = result.action;
      if (!act) return;

      if (act.type === 'navigate') {
        navigate(act.to);
      } else if (act.type === 'search') {
        navigate(`/catalogue?q=${encodeURIComponent(act.query)}`);
      } else if (act.type === 'smart_issue') {
        const params = new URLSearchParams();
        if (act.memberId) params.set('memberId', act.memberId);
        if (act.bookId) params.set('bookId', act.bookId);
        navigate(`/circulation/issue?${params.toString()}`);
      } else if (act.type === 'renew_loan') {
        dispatch({ type: 'RENEW_LOAN', payload: { loanId: act.loanId, nextDueAt: act.nextDueAt } });
        showToast({ title: replyText, type: 'success', action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) } });
      } else if (act.type === 'reserve_book' && currentMember) {
        dispatch({ type: 'RESERVE_BOOK', payload: { bookId: act.bookId, memberId: currentMember.id } });
        showToast({ title: replyText, type: 'success', action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) } });
      } else if (act.type === 'update_settings') {
        dispatch({ type: 'UPDATE_SETTINGS', patch: act.patch });
        showToast({ title: replyText, type: 'success' });
      } else if (act.type === 'ambience') {
        if (act.enabled !== ambientEnabled) {
          toggleAmbience();
        }
      } else if (act.type === 'demo_login') {
        const acct = DEMO_ACCOUNTS[act.role];
        dispatch({ type: 'SIGN_IN', user: acct });
        playWelcomeChime();
        navigate(act.role === 'librarian' ? '/dashboard' : '/my-library');
      } else if (act.type === 'sign_out') {
        dispatch({ type: 'SIGN_OUT' });
        navigate('/signin');
      } else if (act.type === 'read_page') {
        const h1 = document.querySelector('h1')?.textContent || document.title;
        const pageSpeech =
          lang === 'ur'
            ? `آپ اس وقت "${h1}" صفحے پر موجود ہیں۔`
            : `You are currently on ${h1}.`;
        setReply(pageSpeech);
        speakVoiceReply(pageSpeech, lang, speakReplies);
      }
    },
    [
      lang,
      role,
      speakReplies,
      navigate,
      state.books,
      state.copies,
      state.members,
      state.loans,
      state.reservations,
      state.auth?.id,
      dispatch,
      showToast,
      ambientEnabled,
      toggleAmbience,
      playWelcomeChime,
    ]
  );

  const startListening = () => {
    if (!SpeechRecognitionCtor) {
      const msg =
        lang === 'ur'
          ? 'آپ کے براؤزر میں مائیکروفون سپیچ سپورٹ موجود نہیں۔ نیچے کمانڈ ٹائپ کریں یا مثال منتخب کریں۔'
          : 'Live microphone speech recognition is unavailable in this browser. Type a command or tap a sample below.';
      setReply(msg);
      return;
    }

    try {
      const rec = new SpeechRecognitionCtor();
      rec.lang = lang === 'ur' ? 'ur-PK' : 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => {
        setListening(false);
        const errMsg =
          lang === 'ur'
            ? 'آواز سنائی نہیں دی۔ دوبارہ کوشش کریں یا ٹائپ کریں۔'
            : 'Could not hear clearly. Please try again or type your command.';
        setReply(errMsg);
      };
      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        setTranscript(spoken);
        executeCommand(spoken);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop?.();
    setListening(false);
  };

  if (!open) return null;

  const isUrdu = lang === 'ur';

  return (
    <aside role="dialog" aria-label="Voice Assistant" className="voice-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>
          {isUrdu ? 'وائس اسسٹنٹ (اردو / English)' : 'Voice Assistant (English / اردو)'}
        </div>
        <IconButton icon={X} label="Close voice assistant" size="sm" onClick={onClose} />
      </div>

      {/* Preferred Language Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div
          role="group"
          aria-label="Preferred voice language"
          style={{
            display: 'inline-flex',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border-strong)',
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            aria-pressed={lang === 'en'}
            onClick={() => dispatch({ type: 'UPDATE_SETTINGS', patch: { voiceLanguage: 'en' } })}
            style={{
              padding: '6px 12px',
              border: 'none',
              background: lang === 'en' ? 'var(--color-primary-600)' : 'var(--color-surface)',
              color: lang === 'en' ? 'var(--color-on-primary)' : 'var(--color-text)',
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
            }}
          >
            English
          </button>
          <button
            type="button"
            lang="ur"
            aria-pressed={lang === 'ur'}
            onClick={() => dispatch({ type: 'UPDATE_SETTINGS', patch: { voiceLanguage: 'ur' } })}
            style={{
              padding: '6px 12px',
              border: 'none',
              borderLeft: '1px solid var(--color-border)',
              background: lang === 'ur' ? 'var(--color-primary-600)' : 'var(--color-surface)',
              color: lang === 'ur' ? 'var(--color-on-primary)' : 'var(--color-text)',
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
            }}
          >
            اردو (Urdu)
          </button>
        </div>

        <Button
          size="sm"
          variant="ghost"
          icon={speakReplies ? Volume2 : VolumeX}
          onClick={() =>
            dispatch({ type: 'UPDATE_SETTINGS', patch: { voiceSpeakReplies: !speakReplies } })
          }
        >
          {speakReplies ? (isUrdu ? 'آواز آن' : 'Speak: On') : isUrdu ? 'آواز آف' : 'Speak: Off'}
        </Button>
      </div>

      {/* Microphone Trigger */}
      <div style={{ textAlign: 'center', padding: 'var(--space-2) 0' }}>
        <button
          type="button"
          className={`voice-mic-btn ${listening ? 'is-listening' : ''}`}
          aria-label={listening ? 'Stop listening' : 'Start voice command'}
          onClick={listening ? stopListening : startListening}
        >
          {listening ? <MicOff size={24} aria-hidden="true" /> : <Mic size={24} aria-hidden="true" />}
        </button>
        <div
          className="muted"
          dir={isUrdu ? 'rtl' : 'ltr'}
          lang={isUrdu ? 'ur' : 'en'}
          style={{ fontSize: 'var(--text-xs)', marginTop: 8 }}
        >
          {listening
            ? isUrdu
              ? 'سن رہا ہوں… بولیں'
              : 'Listening… speak now'
            : isUrdu
              ? 'بولنے کے لیے مائیک دبائیں یا نیچے کوئی بھی حکم لکھیں'
              : 'Tap the mic or ask anything (search, issue, overdue, theme…)'}
        </div>
      </div>

      {/* Text / Fallback Command Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (transcript.trim()) executeCommand(transcript);
        }}
        style={{ display: 'flex', gap: 6 }}
      >
        <input
          type="text"
          dir={isUrdu ? 'rtl' : 'ltr'}
          lang={isUrdu ? 'ur' : 'en'}
          aria-label={isUrdu ? 'وائس کمانڈ لکھیں' : 'Type a voice command'}
          placeholder={isUrdu ? 'مثلاً: ڈیون کہاں رکھی ہے؟' : 'e.g. Where is Dune? or Issue Clean Code…'}
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          style={{
            flex: 1,
            minHeight: 40,
            padding: '0 12px',
            border: '1.5px solid var(--color-border-strong)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-surface)',
            fontSize: 'var(--text-sm)',
          }}
        />
        <Button type="submit" size="sm" icon={Send} aria-label="Run command">
          {isUrdu ? 'چلائیں' : 'Run'}
        </Button>
      </form>

      {/* Spoken Reply Display */}
      {reply && (
        <div
          role="status"
          dir={isUrdu ? 'rtl' : 'ltr'}
          lang={isUrdu ? 'ur' : 'en'}
          style={{
            padding: 'var(--space-2) var(--space-3)',
            background: 'var(--color-primary-50)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-primary-100)',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-primary-700)',
          }}
        >
          {reply}
        </div>
      )}

      {/* Sample Voice Chips */}
      <div>
        <div
          className="muted"
          dir={isUrdu ? 'rtl' : 'ltr'}
          style={{ fontSize: 'var(--text-xs)', marginBottom: 6 }}
        >
          {isUrdu ? 'آزما کر دیکھیں:' : 'Try asking:'}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} dir={isUrdu ? 'rtl' : 'ltr'}>
          {VOICE_EXAMPLES[lang].map((phrase) => (
            <Chip
              key={phrase}
              onClick={() => {
                setTranscript(phrase);
                executeCommand(phrase);
              }}
            >
              {phrase}
            </Chip>
          ))}
        </div>
      </div>
    </aside>
  );
}
