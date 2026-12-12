import { useEffect, useRef } from 'react';

/**
 * Listens for USB keyboard-wedge barcode scans (§7.6).
 * Rapid sequence of >= 5 characters within 140ms ending with Enter triggers onScan(code).
 */
export function useBarcodeScanner(onScan, enabled = true) {
  const bufRef = useRef('');
  const lastTimeRef = useRef(0);

  useEffect(() => {
    if (!enabled || !onScan) return undefined;

    const handleKeyDown = (e) => {
      const now = Date.now();
      const target = e.target;
      const isScanTarget = target?.hasAttribute?.('data-scan-target');
      const isInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      // If user is typing normally inside a non-scan input, ignore unless burst is ultra-fast
      if (e.key === 'Enter') {
        if (bufRef.current.length >= 5) {
          const code = bufRef.current.trim();
          bufRef.current = '';
          if (!isInput || isScanTarget) {
            e.preventDefault();
            onScan(code);
          }
        }
        bufRef.current = '';
        return;
      }

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (now - lastTimeRef.current > 120) {
          bufRef.current = e.key;
        } else {
          bufRef.current += e.key;
        }
        lastTimeRef.current = now;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onScan, enabled]);
}
