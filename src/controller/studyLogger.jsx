import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

// Standard evaluation tasks from §13.4
export const STUDY_TASKS = [
  { id: 'T1', role: 'Librarian', title: 'Sign in as the demo librarian', targetSec: 15 },
  { id: 'T2', role: 'Librarian', title: 'Find availability & shelf of "Pride and Prejudice"', targetSec: 20 },
  { id: 'T3', role: 'Librarian', title: 'Issue "Pride and Prejudice" to Sara Khan (blocked)', targetSec: 60 },
  { id: 'T4', role: 'Librarian', title: 'Return LN-00102-1 & LN-00087-2 and handle fine', targetSec: 45 },
  { id: 'T5', role: 'Librarian', title: 'Add a new book with ISBN, 2 copies, shelf D-04', targetSec: 90 },
  { id: 'T6', role: 'Librarian', title: 'Find overdue members and send reminders', targetSec: 40 },
  { id: 'T7', role: 'Any', title: 'Increase the text size to Large or Extra large', targetSec: 20 },
  { id: 'T8', role: 'Member', title: 'Sign in as Hamza, renew Dune & reserve Atomic Habits', targetSec: 45 },
];

export const SUS_QUESTIONS = [
  'I think that I would like to use this system frequently.',
  'I found the system unnecessarily complex.',
  'I thought the system was easy to use.',
  'I think that I would need the support of a technical person to be able to use this system.',
  'I found the various functions in this system were well integrated.',
  'I thought there was too much inconsistency in this system.',
  'I would imagine that most people would learn to use this system very quickly.',
  'I found the system very cumbersome to use.',
  'I felt very confident using the system.',
  'I needed to learn a lot of things before I could get going with this system.',
];

export function computeSusScore(answers = []) {
  if (answers.length !== 10 || answers.some((v) => !v)) return null;
  let sum = 0;
  for (let i = 0; i < 10; i += 1) {
    sum += i % 2 === 0 ? answers[i] - 1 : 5 - answers[i];
  }
  return Math.round(sum * 2.5 * 10) / 10;
}

const StudyContext = createContext(null);
const STUDY_STORAGE_KEY = 'libranest_study_v1';

export function StudyProvider({ children }) {
  const location = useLocation();
  const [enabled, setEnabled] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('study') === '1') return true;
    try {
      const saved = JSON.parse(localStorage.getItem(STUDY_STORAGE_KEY) || 'null');
      return Boolean(saved?.enabled);
    } catch {
      return false;
    }
  });

  const [session, setSession] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STUDY_STORAGE_KEY) || 'null');
      if (saved?.session) return saved.session;
    } catch {
      // ignore
    }
    return {
      participantId: 'P1',
      startedAt: new Date().toISOString(),
      tasks: [],
      sus: Array(10).fill(0),
    };
  });

  const [activeTaskIndex, setActiveTaskIndex] = useState(0);
  const [runningTask, setRunningTask] = useState(null); // { taskId, startMs, clicks, keys, errors, undos, helpOpened, path }
  const [awaitingSeqTaskId, setAwaitingSeqTaskId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify({ enabled, session }));
    } catch {
      // ignore
    }
  }, [enabled, session]);

  const hasRunningTask = Boolean(runningTask);

  // Passive click / key / path logging while a task is running
  useEffect(() => {
    if (!enabled || !hasRunningTask) return undefined;

    const onClick = () => {
      setRunningTask((prev) => (prev ? { ...prev, clicks: prev.clicks + 1 } : null));
    };
    const onKey = () => {
      setRunningTask((prev) => (prev ? { ...prev, keys: prev.keys + 1 } : null));
    };

    window.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [enabled, hasRunningTask]);

  useEffect(() => {
    if (!enabled || !hasRunningTask) return;
    setRunningTask((prev) => {
      if (!prev) return null;
      const last = prev.path[prev.path.length - 1];
      if (last === location.pathname) return prev;
      return { ...prev, path: [...prev.path, location.pathname] };
    });
  }, [enabled, location.pathname, hasRunningTask]);

  const logEvent = useCallback(
    (field) => {
      if (!enabled) return;
      setRunningTask((prev) => (prev ? { ...prev, [field]: (prev[field] || 0) + 1 } : null));
    },
    [enabled]
  );

  const startTask = useCallback(
    (idx = activeTaskIndex) => {
      const task = STUDY_TASKS[idx];
      if (!task) return;
      setActiveTaskIndex(idx);
      setAwaitingSeqTaskId(null);
      setRunningTask({
        taskId: task.id,
        start: new Date().toISOString(),
        startMs: Date.now(),
        clicks: 0,
        keys: 0,
        errors: 0,
        undos: 0,
        helpOpened: 0,
        path: [location.pathname],
      });
    },
    [activeTaskIndex, location.pathname]
  );

  const finishTask = useCallback(
    (outcome = 'success') => {
      if (!runningTask) return;
      const record = {
        taskId: runningTask.taskId,
        start: runningTask.start,
        end: new Date().toISOString(),
        durationSec: Math.round((Date.now() - runningTask.startMs) / 100) / 10,
        outcome,
        clicks: runningTask.clicks,
        keys: runningTask.keys,
        errors: runningTask.errors,
        undos: runningTask.undos,
        helpOpened: runningTask.helpOpened,
        path: runningTask.path,
        seq: null,
      };
      setSession((prev) => ({
        ...prev,
        tasks: [...prev.tasks.filter((t) => t.taskId !== record.taskId), record],
      }));
      setRunningTask(null);
      setAwaitingSeqTaskId(record.taskId);
    },
    [runningTask]
  );

  const setSeqRating = useCallback((taskId, seq) => {
    setSession((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.taskId === taskId ? { ...t, seq } : t)),
    }));
    setAwaitingSeqTaskId(null);
    setActiveTaskIndex((i) => Math.min(STUDY_TASKS.length - 1, i + 1));
  }, []);

  const setSusAnswer = useCallback((index, value) => {
    setSession((prev) => {
      const next = [...prev.sus];
      next[index] = value;
      return { ...prev, sus: next };
    });
  }, []);

  const setParticipantId = useCallback((participantId) => {
    setSession((prev) => ({ ...prev, participantId }));
  }, []);

  const resetStudySession = useCallback(() => {
    setRunningTask(null);
    setAwaitingSeqTaskId(null);
    setActiveTaskIndex(0);
    setSession((prev) => ({
      participantId: prev.participantId,
      startedAt: new Date().toISOString(),
      tasks: [],
      sus: Array(10).fill(0),
    }));
  }, []);

  const exportStudyCSV = useCallback(() => {
    const header = 'participantId,taskId,outcome,durationSec,clicks,keys,errors,undos,helpOpened,seq,path,susScore\n';
    const susScore = computeSusScore(session.sus) ?? '';
    const rows = session.tasks
      .map((t) =>
        [
          session.participantId,
          t.taskId,
          t.outcome,
          t.durationSec,
          t.clicks,
          t.keys,
          t.errors,
          t.undos,
          t.helpOpened,
          t.seq ?? '',
          `"${(t.path || []).join(' -> ')}"`,
          susScore,
        ].join(',')
      )
      .join('\n');
    return header + rows;
  }, [session]);

  return (
    <StudyContext.Provider
      value={{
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
        setSusAnswer,
        setParticipantId,
        resetStudySession,
        exportStudyCSV,
        logEvent,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
