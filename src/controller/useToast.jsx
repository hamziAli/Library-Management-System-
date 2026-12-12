import React, { createContext, useCallback, useContext, useState } from 'react';
import { useStore } from '../model/store';
import { playFeedbackSound } from './sound';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const { state, dispatch } = useStore();
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, type = 'info', undoId = null, action = null, duration }) => {
      const id = `TOAST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const ttl = duration ?? (undoId ? 8000 : 6000);

      playFeedbackSound(type === 'error' ? 'error' : 'success', state.settings.sounds);

      setToasts((prev) => {
        const next = [
          ...prev,
          { id, title, type, undoId, action, duration: ttl },
        ];
        return next.slice(-3); // max 3 stacked
      });
      return id;
    },
    [state.settings.sounds]
  );

  const handleUndo = useCallback(
    (toast) => {
      if (toast.undoId) {
        dispatch({ type: 'UNDO', undoId: toast.undoId });
      }
      dismiss(toast.id);
    },
    [dispatch, dismiss]
  );

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismiss, handleUndo }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
