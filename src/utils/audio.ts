// Web Audio API procedural sound engine for Ciam Si 3D & Temple Oracle

let audioCtx: AudioContext | null = null;
let isMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function toggleMute(muted?: boolean): boolean {
  if (muted !== undefined) {
    isMuted = muted;
  } else {
    isMuted = !isMuted;
  }
  return isMuted;
}

export function getIsMuted(): boolean {
  return isMuted;
}

/**
 * Play authentic wooden bamboo sticks clattering against cylinder
 */
export function playBambooRattle(intensity = 1.0): void {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const count = Math.floor(4 + intensity * 6);

  for (let i = 0; i < count; i++) {
    const delay = i * 0.035 + (Math.random() - 0.5) * 0.02;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    // Wood resonant frequencies
    const freq = 450 + Math.random() * 600;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + delay + 0.04);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 1.2, now + delay);
    filter.Q.setValueAtTime(6.0, now + delay);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(0.12 * intensity, now + delay + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.05);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + delay);
    osc.stop(now + delay + 0.06);
  }
}

/**
 * Play deep resonant temple bronze gong / singing bowl
 */
export function playTempleGong(): void {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const fundamental = 110; // Low A
  const harmonics = [
    { freq: fundamental, gain: 0.35, decay: 3.5 },
    { freq: fundamental * 1.58, gain: 0.22, decay: 2.8 },
    { freq: fundamental * 2.32, gain: 0.15, decay: 2.2 },
    { freq: fundamental * 3.01, gain: 0.08, decay: 1.5 },
    { freq: fundamental * 4.25, gain: 0.04, decay: 1.0 },
  ];

  harmonics.forEach(({ freq, gain: targetGain, decay }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    // Slight vibrato
    osc.frequency.linearRampToValueAtTime(freq * 0.998, now + decay);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(targetGain, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + decay);
  });
}

/**
 * Play auspicious celestial chimes / harp sparkle when stick is revealed
 */
export function playCelestialChime(): void {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Pentatonic scale (Gong, Shang, Jiao, Zhi, Yu)
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  notes.forEach((freq, idx) => {
    const delay = idx * 0.07;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + delay);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(0.08, now + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.9);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + delay);
    osc.stop(now + delay + 1.0);
  });
}

/**
 * Play Jiaobei (wood moon blocks) toss and landing clack
 */
export function playJiaobeiClack(): void {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Two blocks hitting ground with slight delay
  [0, 0.06].forEach((delay) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    const freq = 320 + Math.random() * 180;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.3, now + delay + 0.05);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now + delay);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(0.2, now + delay + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + delay);
    osc.stop(now + delay + 0.09);
  });
}
