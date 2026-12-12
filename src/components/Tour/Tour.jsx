import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Modal } from '../Modal/Modal';
import { Button } from '../Button/Button';
import { useStore } from '../../model/store';

const TOUR_STEPS = [
  {
    title: 'Welcome to LibraNest',
    body: 'This quick tour highlights five things that make daily desk work faster and safer. You can replay it anytime from Help.',
  },
  {
    title: '1. Navigation sidebar',
    body: 'Everything sits inside six clear sections: Dashboard, Catalogue, Circulation, Members, Help, and Settings.',
  },
  {
    title: '2. Quick actions & shortcuts',
    body: 'Press I to Issue a book, R to Return books, or Ctrl/⌘ + K to open the Command Palette from anywhere.',
  },
  {
    title: '3. Smart Search',
    body: 'Type natural phrases like "available fantasy by tolkien" or "urdu novels" — removable chips show how your query was understood.',
  },
  {
    title: '4. Contextual help & Accessibility',
    body: 'Click ? in any page header for step-by-step guidance beside your task. Visit Settings to scale text size or turn on high contrast.',
  },
];

export function OnboardingTour({ open, onClose }) {
  const { dispatch } = useStore();
  const [step, setStep] = useState(0);

  const finish = () => {
    dispatch({ type: 'UPDATE_SETTINGS', patch: { tourCompleted: true } });
    setStep(0);
    onClose?.();
  };

  const current = TOUR_STEPS[step];

  return (
    <Modal
      open={open}
      onClose={finish}
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} style={{ color: 'var(--color-primary-600)' }} aria-hidden="true" />
          <span>{current.title}</span>
        </span>
      }
      footer={
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <Button variant="ghost" size="sm" onClick={finish} data-safe-focus="true">
            Skip tour
          </Button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              Step {step + 1} of {TOUR_STEPS.length}
            </span>
            {step > 0 && (
              <Button variant="secondary" size="sm" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            )}
            {step < TOUR_STEPS.length - 1 ? (
              <Button size="sm" onClick={() => setStep((s) => s + 1)}>
                Next
              </Button>
            ) : (
              <Button size="sm" onClick={finish}>
                Get started
              </Button>
            )}
          </div>
        </div>
      }
    >
      <p style={{ fontSize: 'var(--text-md)', color: 'var(--color-text)' }}>{current.body}</p>
    </Modal>
  );
}
