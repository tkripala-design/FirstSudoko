let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    try {
      audioCtx = new AudioContextCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, durationMs: number, volume: number, type: OscillatorType = 'sine', delayMs = 0) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delayMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

export function playPlaceSound(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 65, 0.06, 'triangle');
}

export function playNoteSound(enabled: boolean) {
  if (!enabled) return;
  playTone(760, 40, 0.035, 'sine');
}

export function playEraseSound(enabled: boolean) {
  if (!enabled) return;
  playTone(320, 50, 0.04, 'sine');
}

export function playMistakeSound(enabled: boolean) {
  if (!enabled) return;
  playTone(185, 140, 0.08, 'triangle');
  playTone(145, 160, 0.07, 'sine', 70);
}

export function playWinSound(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 240, 0.06, 'triangle', idx * 85);
  });
}
