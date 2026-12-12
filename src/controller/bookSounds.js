// Synthesized bookshelf feedback (pull, push, spine tap) via Web Audio API.
// Ported from reference beui-bookshelf audio engine.

let context = null;
let master = null;
let users = 0;

function getCtx(enabled = true) {
  if (!enabled || typeof window === 'undefined') return null;
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') {
    void context.resume().catch(() => undefined);
  }
  if (!master || master.context !== context) {
    master = context.createGain();
    master.gain.value = 0.2;
    master.connect(context.destination);
  }
  return context;
}

const buffers = new WeakMap();

function whiteNoise(ctx, seconds) {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function frictionNoise(ctx, seconds) {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const grain = Math.max(1, Math.round(ctx.sampleRate * 0.003));
  let target = 0.6;
  let amp = 0.6;
  for (let i = 0; i < length; i += 1) {
    if (i % grain === 0) {
      target = Math.random() < 0.06 ? 1.5 : 0.3 + Math.random() * 0.7;
    }
    amp += (target - amp) * 0.02;
    data[i] = (Math.random() * 2 - 1) * amp;
  }
  return buffer;
}

function ensureOutput(enabled) {
  const ctx = getCtx(enabled);
  if (!ctx || !master) return null;
  let noise = buffers.get(ctx);
  if (!noise) {
    noise = { white: whiteNoise(ctx, 0.5), friction: frictionNoise(ctx, 0.6) };
    buffers.set(ctx, noise);
  }
  return { ctx, out: master, ...noise };
}

function burst(ctx, out, buffer, at, { type, frequency, to, q = 0.8, attack, decay, gain }) {
  const peakAt = at + attack;
  const end = peakAt + decay * 1.6;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(frequency, at);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, peakAt + decay);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, peakAt);
  env.gain.setTargetAtTime(0, peakAt, decay / 3);
  source.connect(filter).connect(env).connect(out);
  const offset = Math.random() * Math.max(0, buffer.duration - (end - at) - 0.01);
  source.start(at, offset);
  source.stop(end + 0.02);
  source.onended = () => env.disconnect();
}

function body(ctx, out, at, { frequency, decay, gain }) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, at);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.88, at + decay);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.003);
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + decay + 0.02);
  osc.onended = () => env.disconnect();
}

export function createBookSounds() {
  users += 1;
  let disposed = false;
  let lastTap = Number.NEGATIVE_INFINITY;

  return {
    prepare() {
      if (!disposed) ensureOutput(true);
    },
    pull() {
      const state = disposed ? null : ensureOutput(true);
      if (!state) return;
      const { ctx, out, white, friction } = state;
      const now = ctx.currentTime;
      burst(ctx, out, white, now, { type: 'highpass', frequency: 3200, attack: 0.001, decay: 0.012, gain: 0.3 });
      burst(ctx, out, friction, now + 0.008, { type: 'bandpass', frequency: 850, to: 2000, q: 0.7, attack: 0.05, decay: 0.17, gain: 0.75 });
      burst(ctx, out, white, now + 0.2, { type: 'lowpass', frequency: 1100, q: 0.5, attack: 0.002, decay: 0.06, gain: 0.45 });
      body(ctx, out, now + 0.2, { frequency: 190, decay: 0.07, gain: 0.22 });
    },
    push() {
      const state = disposed ? null : ensureOutput(true);
      if (!state) return;
      const { ctx, out, white, friction } = state;
      const now = ctx.currentTime;
      burst(ctx, out, friction, now, { type: 'bandpass', frequency: 1800, to: 750, q: 0.7, attack: 0.04, decay: 0.17, gain: 0.65 });
      burst(ctx, out, white, now + 0.22, { type: 'highpass', frequency: 2200, attack: 0.001, decay: 0.01, gain: 0.35 });
      burst(ctx, out, white, now + 0.22, { type: 'lowpass', frequency: 600, q: 0.6, attack: 0.002, decay: 0.08, gain: 0.75 });
      body(ctx, out, now + 0.22, { frequency: 115, decay: 0.09, gain: 0.4 });
    },
    tap() {
      const state = disposed ? null : ensureOutput(true);
      if (!state) return;
      const { ctx, out, friction } = state;
      const now = ctx.currentTime;
      if (now - lastTap < 0.045) return;
      lastTap = now;
      burst(ctx, out, friction, now, { type: 'bandpass', frequency: 2600 + Math.random() * 900, to: 1800, attack: 0.004, decay: 0.04, gain: 0.3 });
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      users -= 1;
      if (users <= 0 && context) {
        void context.close().catch(() => undefined);
        context = null;
        master = null;
      }
    },
  };
}
