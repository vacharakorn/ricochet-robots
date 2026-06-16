let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function tone(freq: number, duration: number, volume = 0.15, type: OscillatorType = 'sine') {
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.start();
    osc.stop(c.currentTime + duration);
  } catch {
    // AudioContext may be blocked before user interaction; silently ignore
  }
}

export function playMove() {
  tone(600, 0.08, 0.12, 'square');
}

export function playUndo() {
  tone(300, 0.08, 0.1, 'square');
}

export function playBid() {
  tone(880, 0.06, 0.08);
}

export function playSuccess() {
  // Ascending arpeggio
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => tone(f, 0.15, 0.18), i * 80);
  });
}

export function playForfeit() {
  tone(200, 0.3, 0.1, 'sawtooth');
}
