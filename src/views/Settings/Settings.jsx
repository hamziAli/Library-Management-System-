// HCI: DF-CUST, HP-IND, PD-DM, NO6, SH6, L10N
import React, { useState } from 'react';
import { Download, RotateCcw, Upload, ClipboardCheck } from 'lucide-react';
import { useStore } from '../../model/store';
import { SHORTCUTS } from '../../config/shortcuts';
import { SUS_QUESTIONS, computeSusScore, useStudy } from '../../controller/studyLogger';
import { useToast } from '../../controller/useToast';
import { PageHeader } from '../../layout/PageHeader';
import { Tabs } from '../../components/Tabs/Tabs';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Modal } from '../../components/Modal/Modal';
import { TextField } from '../../components/TextField/TextField';
import { Badge } from '../../components/Badge/Badge';

export function Settings({ openHelp }) {
  const { state, dispatch } = useStore();
  const { showToast } = useToast();
  const {
    enabled: studyEnabled,
    setEnabled: setStudyEnabled,
    session,
    setParticipantId,
    setSusAnswer,
    resetStudySession,
    exportStudyCSV,
  } = useStudy();

  const [tab, setTab] = useState('appearance');
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');

  const s = state.settings;
  const update = (patch) => dispatch({ type: 'UPDATE_SETTINGS', patch });

  const deletedBooks = state.books.filter((b) => Boolean(b.deletedAt));
  const susScore = computeSusScore(session.sus);

  const handleExportJson = () => {
    const payload = {
      books: state.books,
      copies: state.copies,
      members: state.members,
      loans: state.loans,
      reservations: state.reservations,
      activities: state.activities,
      notifications: state.notifications,
      remindedLoanIds: state.remindedLoanIds,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `libranest-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ title: 'Exported library backup JSON', type: 'success' });
  };

  const handleImportJson = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.books)) throw new Error('Invalid format');
        dispatch({ type: 'IMPORT_DATA', payload: parsed });
        showToast({ title: 'Imported backup successfully', type: 'success' });
      } catch {
        showToast({
          title: 'Could not read that JSON file. Choose a valid LibraNest backup.',
          type: 'error',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadStudyCsv = () => {
    const csv = exportStudyCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.participantId || 'participant'}_study.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <PageHeader
        title="Settings"
        subtitle="Every change applies immediately and is saved in your browser."
        onHelp={() => openHelp?.('accessibility-settings')}
        actions={
          <Button
            variant="secondary"
            icon={RotateCcw}
            onClick={() => {
              dispatch({ type: 'RESET_SETTINGS' });
              showToast({
                title: 'Reset settings to defaults',
                type: 'info',
                action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
              });
            }}
          >
            Reset to defaults
          </Button>
        }
      />

      <Tabs
        ariaLabel="Settings categories"
        activeKey={tab}
        onChange={setTab}
        tabs={[
          { key: 'appearance', label: 'Appearance' },
          { key: 'accessibility', label: 'Accessibility' },
          { key: 'shortcuts', label: 'Shortcuts' },
          { key: 'data', label: 'Data & backup' },
          { key: 'study', label: 'Study mode' },
        ]}
      />

      {tab === 'appearance' && (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 'var(--space-2)' }}>Theme</legend>
            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              {[
                { value: 'light', label: 'Light (paper)' },
                { value: 'dark', label: 'Dark' },
                { value: 'system', label: 'Match my device' },
              ].map((opt) => (
                <label key={opt.value} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', minHeight: 40 }}>
                  <input
                    type="radio"
                    name="theme"
                    value={opt.value}
                    checked={s.theme === opt.value}
                    onChange={(e) => update({ theme: e.target.value })}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 'var(--space-2)' }}>Text size</legend>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
              {[
                { value: 'sm', label: 'Small (14px)' },
                { value: 'md', label: 'Medium (16px)' },
                { value: 'lg', label: 'Large (18px)' },
                { value: 'xl', label: 'Extra large (20px)' },
              ].map((opt) => (
                <Button
                  key={opt.value}
                  size="sm"
                  variant={s.textSize === opt.value ? 'primary' : 'secondary'}
                  onClick={() => update({ textSize: opt.value })}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
            <div
              style={{
                padding: 'var(--space-3)',
                background: 'var(--color-surface-2)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
              }}
            >
              <strong>Live preview:</strong> The quick brown fox jumps over the lazy dog. Due Fri, 25 Dec 2026.
            </div>
          </fieldset>

          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 'var(--space-2)' }}>Density</legend>
            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              {[
                { value: 'comfortable', label: 'Comfortable' },
                { value: 'compact', label: 'Compact' },
              ].map((opt) => (
                <label key={opt.value} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="density"
                    value={opt.value}
                    checked={s.density === opt.value}
                    onChange={(e) => update({ density: e.target.value })}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 'var(--space-2)' }}>Date format</legend>
            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              {[
                { value: 'medium', label: 'Fri, 25 Dec 2026' },
                { value: 'numeric', label: '25/12/2026' },
              ].map((opt) => (
                <label key={opt.value} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="dateFormat"
                    value={opt.value}
                    checked={s.dateFormat === opt.value}
                    onChange={(e) => update({ dateFormat: e.target.value })}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </Card>
      )}

      {tab === 'accessibility' && (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {[
            { label: 'High contrast', key: 'highContrast', desc: 'Stronger borders and darker muted text (WCAG AAA-friendly)' },
          { label: 'Reduce motion', key: 'reduceMotion', desc: 'Disable page and drawer animations' },
          { label: 'Sounds on actions', key: 'sounds', desc: 'Play subtle tick on issue/return and low tone on error' },
          { label: 'Underline all links', key: 'underlineLinks', desc: 'Keep navigation and action links underlined everywhere' },
          { label: 'Show shortcut hints', key: 'shortcutHints', desc: 'Display key labels (I, R, N) on buttons and tooltips' },
          ].map((item) => (
            <div
              key={item.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
              }}
            >
              <label htmlFor={`a11y-${item.key}`} style={{ flex: 1, cursor: 'pointer' }}>
                <span style={{ display: 'block', fontWeight: 600, fontSize: 'var(--text-sm)' }}>{item.label}</span>
                <span className="muted" style={{ display: 'block', fontSize: 'var(--text-xs)' }}>{item.desc}</span>
              </label>
              <input
                id={`a11y-${item.key}`}
                type="checkbox"
                checked={Boolean(s[item.key])}
                onChange={(e) => update({ [item.key]: e.target.checked })}
                style={{ width: 20, height: 20, cursor: 'pointer' }}
              />
            </div>
          ))}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              padding: 'var(--space-3)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Voice Assistant language</div>
              <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                Preferred language for spoken commands and audio replies
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                size="sm"
                variant={(s.voiceLanguage || 'en') === 'en' ? 'primary' : 'secondary'}
                onClick={() => update({ voiceLanguage: 'en' })}
              >
                English
              </Button>
              <Button
                size="sm"
                lang="ur"
                variant={s.voiceLanguage === 'ur' ? 'primary' : 'secondary'}
                onClick={() => update({ voiceLanguage: 'ur' })}
              >
                اردو (Urdu)
              </Button>
            </div>
          </div>
        </Card>
      )}

      {tab === 'shortcuts' && (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
            <label htmlFor="shortcuts-enabled-toggle" style={{ flex: 1, cursor: 'pointer' }}>
              <span style={{ display: 'block', fontWeight: 600 }}>Enable single-key shortcuts (I, R, N, E, /)</span>
              <span className="muted" style={{ display: 'block', fontSize: 'var(--text-xs)' }}>
                Turn this off if you use a screen reader or prefer Ctrl/⌘ + K only.
              </span>
            </label>
            <input
              id="shortcuts-enabled-toggle"
              type="checkbox"
              checked={s.shortcutsEnabled ?? true}
              onChange={(e) => update({ shortcutsEnabled: e.target.checked })}
              style={{ width: 20, height: 20, cursor: 'pointer' }}
            />
          </div>

          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
            {SHORTCUTS.map((sc) => (
              <div
                key={sc.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--color-border)',
                  fontSize: 'var(--text-sm)',
                }}
              >
                <span>{sc.label}</span>
                <span style={{ display: 'inline-flex', gap: 4 }}>
                  {sc.keys.map((k) => (
                    <kbd key={k} style={{ padding: '2px 7px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border-strong)', borderRadius: 4, fontSize: 12 }}>
                      {k}
                    </kbd>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'data' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)' }}>Backup & restore</h2>
            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <Button variant="secondary" icon={Download} onClick={handleExportJson}>
                Export JSON backup
              </Button>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  minHeight: 44,
                  padding: '0 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border-strong)',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                <Upload size={18} aria-hidden="true" />
                <span>Import JSON backup</span>
                <input
                  type="file"
                  accept="application/json"
                  className="sr-only"
                  onChange={(e) => handleImportJson(e.target.files?.[0])}
                />
              </label>
            </div>
          </Card>

          <Card>
            <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-3)' }}>
              Recently deleted ({deletedBooks.length})
            </h2>
            {deletedBooks.length === 0 ? (
              <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>No deleted books.</p>
            ) : (
              <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {deletedBooks.map((b) => (
                  <li key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
                    <span>{b.title}</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        dispatch({ type: 'RESTORE_BOOK', payload: { bookId: b.id } });
                        showToast({ title: `Restored "${b.title}"`, type: 'success' });
                      }}
                    >
                      Restore
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card style={{ borderColor: 'var(--color-danger-600)' }}>
            <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)', color: 'var(--color-danger-600)' }}>
              Reset demo data
            </h2>
            <p className="muted" style={{ fontSize: 'var(--text-sm)', margin: '6px 0 12px' }}>
              Restores all books, members, loans, and reservations to the initial demo state.
            </p>
            <Button variant="danger" onClick={() => setResetModalOpen(true)}>
              Reset demo data…
            </Button>
          </Card>
        </div>
      )}

      {tab === 'study' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ClipboardCheck size={20} aria-hidden="true" />
                  Usability Study Mode (G6)
                </h2>
                <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                  Logs task timings, clicks, keystrokes, errors, SEQ ratings, and System Usability Scale (SUS).
                </p>
              </div>
              <Button
                variant={studyEnabled ? 'primary' : 'secondary'}
                onClick={() => setStudyEnabled(!studyEnabled)}
              >
                {studyEnabled ? 'Study panel visible (Hide)' : 'Show floating Study panel'}
              </Button>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ width: 180 }}>
                <TextField
                  label="Participant ID"
                  value={session.participantId}
                  onChange={(e) => setParticipantId(e.target.value)}
                />
              </div>
              <Button variant="secondary" icon={Download} onClick={handleDownloadStudyCsv}>
                Export CSV
              </Button>
              <Button variant="ghost" onClick={resetStudySession}>
                Clear session logs
              </Button>
            </div>

            {session.tasks.length > 0 && (
              <div>
                <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 8 }}>
                  Logged tasks ({session.tasks.length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 'var(--text-xs)' }}>
                  {session.tasks.map((t) => (
                    <div
                      key={t.taskId}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: 8,
                        background: 'var(--color-surface-2)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <span>
                        <strong>{t.taskId}</strong> ({t.outcome}) · {t.durationSec}s · {t.clicks} clicks · {t.errors} errors
                      </span>
                      <Badge variant="info">SEQ: {t.seq ?? '—'}/7</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)' }}>
                System Usability Scale (SUS)
              </h2>
              <Badge variant={susScore >= 80 ? 'success' : susScore ? 'info' : 'neutral'}>
                {susScore !== null ? `SUS Score: ${susScore} / 100` : 'Answer all 10 items to compute score'}
              </Badge>
            </div>

            {SUS_QUESTIONS.map((q, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--color-border)',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 'var(--text-sm)', flex: 1, minWidth: 240 }}>
                  {idx + 1}. {q}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      aria-label={`Question ${idx + 1} rating ${val}`}
                      aria-pressed={session.sus[idx] === val}
                      onClick={() => setSusAnswer(idx, val)}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--color-border-strong)',
                        background: session.sus[idx] === val ? 'var(--color-primary-600)' : 'var(--color-surface)',
                        color: session.sus[idx] === val ? 'var(--color-on-primary)' : 'var(--color-text)',
                        fontWeight: 600,
                      }}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* Reset Confirmation Modal (forcing function: type RESET) */}
      <Modal
        open={resetModalOpen}
        onClose={() => { setResetModalOpen(false); setResetConfirmText(''); }}
        title="Reset all demo data?"
        footer={
          <>
            <Button variant="secondary" data-safe-focus="true" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={resetConfirmText.trim().toUpperCase() !== 'RESET'}
              onClick={() => {
                dispatch({ type: 'RESET_DEMO_DATA' });
                setResetModalOpen(false);
                setResetConfirmText('');
                showToast({ title: 'Demo data restored to defaults', type: 'info' });
              }}
            >
              Confirm reset
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
            This overwrites any books, members, or loans you added in this browser. Type <strong>RESET</strong> to confirm.
          </p>
          <TextField
            label="Type RESET to confirm"
            value={resetConfirmText}
            onChange={(e) => setResetConfirmText(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
