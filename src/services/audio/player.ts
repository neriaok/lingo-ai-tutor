import { setMouthSource, setSpeaking } from './mouth';

/**
 * Gapless player for the 24 kHz 16-bit PCM chunks streamed by Gemini Live.
 * Exposes the output amplitude to the avatar for real lip-sync, and can be
 * cut instantly when the learner interrupts.
 */
export class PcmPlayer {
  private ctx: AudioContext;
  private gain: GainNode;
  private analyser: AnalyserNode;
  private buf: Uint8Array<ArrayBuffer>;
  private nextTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private idleTimer = 0;
  private keepAlive: AudioBufferSourceNode | null = null;
  private warm = false;
  /** Extra jitter buffer (s), grown when chunks arrive late on a slow network and eased back when it's smooth. */
  private extraLead = 0;
  private underrunThisReply = false;

  constructor(private sampleRate = 24000) {
    this.ctx = new AudioContext();
    this.gain = this.ctx.createGain();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.buf = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));
    this.gain.connect(this.analyser);
    // Play straight through Web Audio: routing via a media element interfered with the
    // phone's echo cancellation, so the tutor could "hear" (and drift towards) its own voice.
    this.analyser.connect(this.ctx.destination);
    setMouthSource(() => this.level());
    this.startKeepAlive();
  }

  /**
   * Phones put an idle audio output to sleep, and waking it swallows the first few hundred
   * milliseconds — the tutor's first words. A constant, inaudible (-80 dB) noise keeps it awake.
   */
  private startKeepAlive(): void {
    const len = this.ctx.sampleRate;
    const noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * 1e-4;
    const src = this.ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.connect(this.ctx.destination);
    src.start();
    this.keepAlive = src;
  }

  async resume(): Promise<void> {
    if (this.ctx.state !== 'running') await this.ctx.resume();
  }

  /** RMS of the current output, scaled to roughly 0..1. */
  level(): number {
    this.analyser.getByteTimeDomainData(this.buf);
    let sum = 0;
    for (let i = 0; i < this.buf.length; i += 1) {
      const v = (this.buf[i] - 128) / 128;
      sum += v * v;
    }
    return Math.min(1, Math.sqrt(sum / this.buf.length) * 4.5);
  }

  play(base64: string): void {
    const bin = atob(base64);
    const len = bin.length >> 1;
    const audio = this.ctx.createBuffer(1, len, this.sampleRate);
    const ch = audio.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      const lo = bin.charCodeAt(i * 2);
      const hi = bin.charCodeAt(i * 2 + 1);
      let v = (hi << 8) | lo;
      if (v >= 0x8000) v -= 0x10000;
      ch[i] = v / 0x8000;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = audio;
    src.connect(this.gain);
    // After a pause, start slightly later so the very first samples aren't clipped.
    const now = this.ctx.currentTime;
    const fresh = this.nextTime < now;
    // A gap in the middle of a reply means the network is slower than playback: buffer more from now on.
    if (fresh && this.nextTime > 0 && now - this.nextTime < 0.8) {
      this.extraLead = Math.min(0.6, this.extraLead + 0.15);
      this.underrunThisReply = true;
    } else if (fresh) {
      // A new reply: if the previous one played without gaps, slowly give the extra buffer back.
      if (!this.underrunThisReply) this.extraLead *= 0.7;
      this.underrunThisReply = false;
    }
    // The very first reply of a call gets a little more room while the output warms up.
    const lead = (!this.warm ? 0.25 : fresh ? 0.12 : 0.03) + (fresh ? this.extraLead : 0);
    this.warm = true;
    const start = Math.max(this.ctx.currentTime + lead, this.nextTime);
    src.start(start);
    this.nextTime = start + audio.duration;
    this.sources.add(src);
    setSpeaking(true);
    window.clearTimeout(this.idleTimer);
    src.onended = () => {
      this.sources.delete(src);
      if (this.sources.size === 0) {
        this.idleTimer = window.setTimeout(() => setSpeaking(false), 250);
      }
    };
  }

  isPlaying(): boolean {
    return this.sources.size > 0;
  }

  /** Stops everything queued — used when the learner barges in. */
  interrupt(): void {
    this.sources.forEach((s) => {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    });
    this.sources.clear();
    this.nextTime = 0;
    setSpeaking(false);
  }

  async close(): Promise<void> {
    this.interrupt();
    try {
      this.keepAlive?.stop();
    } catch {
      /* already stopped */
    }
    this.keepAlive = null;
    setMouthSource(null);
    await this.ctx.close().catch(() => undefined);
  }
}
