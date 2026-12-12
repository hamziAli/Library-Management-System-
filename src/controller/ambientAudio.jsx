import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const AmbientContext = createContext(null);

const CHORDS = [
  [293.66, 369.99, 440.0, 659.25], // Dmaj9
  [246.94, 329.63, 392.0, 587.33], // Em9
  [196.0, 293.66, 369.99, 493.88], // Gmaj7
  [220.0, 277.18, 329.63, 493.88], // Aadd9
];

function createPinkNoiseBuffer(ctx, seconds = 4) {
  const len = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const out = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    out[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
  }
  return buffer;
}

export function AmbientSoundProvider({ children }) {
  const [enabled, setEnabled] = useState(true);
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef(null);
  const masterRef = useRef(null);
  const noiseSrcRef = useRef(null);
  const chordTimerRef = useRef(null);
  const chordIdxRef = useRef(0);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!ctxRef.current) {
      ctxRef.current = new Ctor();
      masterRef.current = ctxRef.current.createGain();
      masterRef.current.gain.value = 0.0001;
      masterRef.current.connect(ctxRef.current.destination);
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume().catch(() => undefined);
    }
    return ctxRef.current;
  }, []);

  const scheduleChord = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;

    const chord = CHORDS[chordIdxRef.current % CHORDS.length];
    chordIdxRef.current += 1;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 680;
    filter.connect(master);

    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032 / chord.length, now + 2.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 6.4);
      osc.connect(gain).connect(filter);
      osc.start(now + i * 0.14);
      osc.stop(now + 6.6);
    });
  }, []);

  const startAmbience = useCallback(() => {
    if (!enabled) return;
    const ctx = ensureContext();
    const master = masterRef.current;
    if (!ctx || !master) return;

    if (!noiseSrcRef.current) {
      try {
        const buffer = createPinkNoiseBuffer(ctx, 4);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;

        const noiseGain = ctx.createGain();
        noiseGain.gain.value = 0.22;

        src.connect(filter).connect(noiseGain).connect(master);
        src.start();
        noiseSrcRef.current = src;
      } catch {
        // Ignore if audio buffer unavailable
      }
    }

    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.85, ctx.currentTime, 0.8);

    if (!chordTimerRef.current) {
      scheduleChord();
      chordTimerRef.current = setInterval(scheduleChord, 5800);
    }
    setPlaying(true);
  }, [enabled, ensureContext, scheduleChord]);

  const stopAmbience = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
    }
    if (chordTimerRef.current) {
      clearInterval(chordTimerRef.current);
      chordTimerRef.current = null;
    }
    setPlaying(false);
  }, []);

  const toggleAmbience = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopAmbience();
      } else {
        setTimeout(() => startAmbience(), 0);
      }
      return next;
    });
  }, [startAmbience, stopAmbience]);

  // Play gentle soothing chime on Sign Up / Log In
  const playWelcomeChime = useCallback(() => {
    if (!enabled) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25]; // A major warm triad
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }, [enabled, ensureContext]);

  // Unlock soothing library ambience on first user interaction when enabled
  useEffect(() => {
    if (!enabled || playing) return undefined;
    const unlock = () => {
      startAmbience();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [enabled, playing, startAmbience]);

  useEffect(() => {
    return () => {
      if (chordTimerRef.current) clearInterval(chordTimerRef.current);
      try {
        noiseSrcRef.current?.stop();
      } catch {
        // ignore
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  return (
    <AmbientContext.Provider
      value={{ enabled, playing, toggleAmbience, startAmbience, playWelcomeChime }}
    >
      {children}
    </AmbientContext.Provider>
  );
}

export function useAmbientSound() {
  const ctx = useContext(AmbientContext);
  if (!ctx) {
    return {
      enabled: false,
      playing: false,
      toggleAmbience: () => {},
      startAmbience: () => {},
      playWelcomeChime: () => {},
    };
  }
  return ctx;
}
