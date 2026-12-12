import React, { useRef } from 'react';
import './Tabs.css';

export function Tabs({ tabs = [], activeKey, onChange, ariaLabel = 'Sections' }) {
  const listRef = useRef(null);

  const handleKeyDown = (e, index) => {
    let next = null;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (next !== null) {
      e.preventDefault();
      onChange?.(tabs[next].key);
      const btns = listRef.current?.querySelectorAll('[role="tab"]');
      btns?.[next]?.focus();
    }
  };

  return (
    <div ref={listRef} role="tablist" aria-label={ariaLabel} className="tabs-list">
      {tabs.map((tab, idx) => {
        const active = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange?.(tab.key)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`tab-btn ${active ? 'is-active' : ''}`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && tab.count !== null && (
              <span className="tab-count tabular-nums">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
