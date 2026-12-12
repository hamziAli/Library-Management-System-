import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../model/store';

export function useGlobalShortcuts({ onOpenPalette, onOpenHelp, onOpenShortcutsModal }) {
  const { state } = useStore();
  const navigate = useNavigate();
  const chordRef = useRef(null);

  useEffect(() => {
    const enabled = state.settings.shortcutsEnabled ?? true;
    if (!enabled) return undefined;

    const isLibrarian = state.auth?.role === 'librarian';

    const onKeyDown = (e) => {
      // Ctrl/Cmd + K works everywhere (even inside inputs)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenPalette?.();
        return;
      }

      const target = e.target;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toLowerCase();

      // Handle two-key G chord
      if (chordRef.current === 'g') {
        chordRef.current = null;
        if (key === 'd' && isLibrarian) {
          e.preventDefault();
          navigate('/dashboard');
        } else if (key === 'c') {
          e.preventDefault();
          navigate('/catalogue');
        } else if (key === 'm' && isLibrarian) {
          e.preventDefault();
          navigate('/members');
        }
        return;
      }

      if (key === 'g') {
        chordRef.current = 'g';
        setTimeout(() => {
          chordRef.current = null;
        }, 900);
        return;
      }

      if (key === '/') {
        e.preventDefault();
        const searchEl = document.querySelector('[data-global-search="true"]');
        if (searchEl) {
          searchEl.focus();
        } else {
          navigate('/catalogue');
        }
      } else if (key === 'i' && isLibrarian) {
        e.preventDefault();
        navigate('/circulation/issue');
      } else if (key === 'r' && isLibrarian) {
        e.preventDefault();
        navigate('/circulation/return');
      } else if (e.key === '?') {
        e.preventDefault();
        onOpenShortcutsModal?.();
      } else if (key === 'h') {
        onOpenHelp?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.settings.shortcutsEnabled, state.auth?.role, navigate, onOpenPalette, onOpenHelp, onOpenShortcutsModal]);
}
