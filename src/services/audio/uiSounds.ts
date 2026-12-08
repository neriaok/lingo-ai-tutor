/**
 * Tiny synthesized UI sounds (no audio files): a rising "pop" when push-to-talk starts and a
 * falling one when it ends, like WhatsApp voice messages, plus a light haptic tick.
 */
let ctx: AudioContext | null = null;

const audio = (): AudioContext | null => {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
};

const blip = (from: number, to: number, ms: number, delay = 0): void => {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(to, t0 + ms / 1000);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + ms / 1000 + 0.02);
};

const tick = (pattern: number | number[]): void => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* not supported */
  }
};

export const playTalkStart = (): void => {
  blip(620, 980, 70);
  tick(12);
};

export const playTalkEnd = (): void => {
  blip(900, 520, 90);
  tick([8, 40, 8]);
};
