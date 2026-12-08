let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak: number = 0.06,
  delaySec: number = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

export function playEdgeSound(enabled: boolean, isPlayerOne: boolean): void {
  if (!enabled) return;
  playTone(isPlayerOne ? 520 : 390, 0.09, 'triangle', 0.045);
}

export function playBoxClaimSound(enabled: boolean, boxCount: number, isPlayerOne: boolean): void {
  if (!enabled) return;
  const base = isPlayerOne ? 587.33 : 493.88;
  playTone(base, 0.14, 'sine', 0.06, 0);
  playTone(base * 1.25, 0.18, 'sine', 0.055, 0.06);
  if (boxCount > 1) {
    playTone(base * 1.5, 0.22, 'sine', 0.06, 0.12);
  }
}

export function playVictorySound(enabled: boolean, isDraw: boolean): void {
  if (!enabled) return;
  if (isDraw) {
    playTone(440, 0.16, 'sine', 0.05, 0);
    playTone(440, 0.24, 'sine', 0.05, 0.15);
    return;
  }
  playTone(523.25, 0.14, 'triangle', 0.06, 0);
  playTone(659.25, 0.14, 'triangle', 0.06, 0.1);
  playTone(783.99, 0.16, 'triangle', 0.06, 0.2);
  playTone(1046.5, 0.34, 'sine', 0.07, 0.3);
}
