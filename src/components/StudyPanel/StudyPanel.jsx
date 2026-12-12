import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Download, Play, Square, X } from 'lucide-react';
import { STUDY_TASKS, useStudy } from '../../controller/studyLogger';
import { Button } from '../Button/Button';

export function StudyPanel() {
  const {
    enabled,
    setEnabled,
    session,
    activeTaskIndex,
    setActiveTaskIndex,
    runningTask,
    awaitingSeqTaskId,
    startTask,
    finishTask,
    setSeqRating,
    exportStudyCSV,
  } = useStudy();

  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!runningTask) {
      setElapsedSec(0);
      return undefined;
    }
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - runningTask.startMs) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [runningTask]);

  if (!enabled) return null;

  const task = STUDY_TASKS[activeTaskIndex] || STUDY_TASKS[0];
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');

  const handleDownloadCsv = () => {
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
    <aside
      aria-label="Usability Study Mode"
      style={{
        position: 'fixed',
        bottom: 'var(--space-4)',
        right: 'var(--space-4)',
        zIndex: 85,
        width: 'min(360px, calc(100vw - 32px))',
        background: 'var(--color-surface)',
        border: '2px solid var(--color-accent-600)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-3)',
        padding: 'var(--space-4)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 'var(--text-xs)', color: 'var(--color-accent-600)', textTransform: 'uppercase' }}>
          <ClipboardCheck size={15} aria-hidden="true" />
          Study mode · {session.participantId}
        </span>
        <button
          type="button"
          aria-label="Hide study mode panel"
          onClick={() => setEnabled(false)}
          style={{ border: 'none', background: 'transparent', padding: 4 }}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <label htmlFor="study-task-select" className="sr-only">
          Select task
        </label>
        <select
          id="study-task-select"
          value={activeTaskIndex}
          disabled={Boolean(runningTask)}
          onChange={(e) => setActiveTaskIndex(Number(e.target.value))}
          style={{
            flex: 1,
            padding: '6px 8px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border-strong)',
            fontSize: 'var(--text-xs)',
            background: 'var(--color-surface)',
          }}
        >
          {STUDY_TASKS.map((t, idx) => (
            <option key={t.id} value={idx}>
              {t.id} ({t.role}): {t.title}
            </option>
          ))}
        </select>
      </div>

      <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>
        {task.id}: {task.title}
      </div>

      {awaitingSeqTaskId ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4 }}>
          <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
            How easy was {awaitingSeqTaskId}? (1 = very difficult, 7 = very easy)
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSeqRating(awaitingSeqTaskId, n)}
                style={{
                  flex: 1,
                  minHeight: 34,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border-strong)',
                  background: 'var(--color-surface-2)',
                  fontWeight: 600,
                  fontSize: 'var(--text-xs)',
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <span className="tabular-nums" style={{ fontWeight: 700, fontSize: 'var(--text-md)' }}>
            ⏱ {mm}:{ss}
          </span>
          {runningTask ? (
            <div style={{ display: 'flex', gap: 6 }}>
              <Button size="sm" onClick={() => finishTask('success')}>
                Done
              </Button>
              <Button size="sm" variant="secondary" icon={Square} onClick={() => finishTask('give_up')}>
                Give up
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 6 }}>
              <Button size="sm" icon={Play} onClick={() => startTask(activeTaskIndex)}>
                Start
              </Button>
              <Button size="sm" variant="ghost" icon={Download} onClick={handleDownloadCsv}>
                CSV
              </Button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
