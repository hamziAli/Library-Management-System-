import React from 'react';
import { Check } from 'lucide-react';
import './Stepper.css';

export function Stepper({ steps = [], currentIndex = 0, onStepClick }) {
  return (
    <nav aria-label="Progress" className="stepper">
      {steps.map((step, idx) => {
        const isCompleted = idx < currentIndex;
        const isCurrent = idx === currentIndex;
        const clickable = isCompleted && typeof onStepClick === 'function';

        return (
          <React.Fragment key={step.label}>
            {idx > 0 && (
              <div
                aria-hidden="true"
                className={`stepper-line ${idx <= currentIndex ? 'is-done' : ''}`}
              />
            )}
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`stepper-item ${isCompleted ? 'is-completed' : ''} ${
                isCurrent ? 'is-current' : ''
              }`}
            >
              <span className="stepper-circle">
                {isCompleted ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : idx + 1}
              </span>
              <span className="stepper-meta">
                <span>{step.label}</span>
                {step.summary && <span className="stepper-sub">{step.summary}</span>}
              </span>
            </button>
          </React.Fragment>
        );
      })}
    </nav>
  );
}
