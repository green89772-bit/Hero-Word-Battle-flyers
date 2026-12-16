let audioCtx: AudioContext | null = null;
let isMuted = false;
let bgmEnabled = true;
let bgmRunning = false;
let bgmTimer: number | null = null;
let bgmStep = 0;
let bgmMasterGain: GainNode | null = null;
let bgmDuckCount = 0;

const BGM_NORMAL_GAIN = 0.055;
const BGM_DUCKED_GAIN = 0.014;

// Gentle sunlit meadow chord progression (C -> G -> Am -> F), 16 steps (8th-note feel @ ~86 BPM)
const MELODY_STEPS: (number | null)[] = [
  523.25, // C5
  659.25, // E5
  783.99, // G5
  659.25, // E5
  587.33, // D5
  783.99, // G5
  659.25, // E5
  null,
  523.25, // C5
  659.25, // E5
  880.0,  // A5
  783.99, // G5
  698.46, // F5
  659.25, // E5
  587.33, // D5
  null,
];

const BASS_STEPS: (number | null)[] = [
  261.63, null, null, null, // C4
  196.0,  null, null, null, // G3
  220.0,  null, null, null, // A3
  174.61, null, 196.0, null, // F3 -> G3
];

function getCtx(): AudioContext | null {
  if (isMuted || typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getBgmBus(ctx: AudioContext): GainNode {
  if (!bgmMasterGain) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1450;

    const master = ctx.createGain();
    master.gain.value = bgmDuckCount > 0 ? BGM_DUCKED_GAIN : BGM_NORMAL_GAIN;

    master.connect(filter);
    filter.connect(ctx.destination);
    bgmMasterGain = master;
  }
  return bgmMasterGain;
}

function updateBgmGain() {
  if (!audioCtx || !bgmMasterGain) return;
  const now = audioCtx.currentTime;
  const target =
    isMuted || !bgmEnabled
      ? 0.0001
      : bgmDuckCount > 0
      ? BGM_DUCKED_GAIN
      : BGM_NORMAL_GAIN;
  bgmMasterGain.gain.cancelScheduledValues(now);
  bgmMasterGain.gain.setTargetAtTime(target, now, 0.12);
}

function playBgmNote(
  ctx: AudioContext,
  bus: GainNode,
  freq: number,
  duration: number,
  type: OscillatorType,
  vol: number
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(bus);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function tickBgm() {
  if (!bgmRunning || isMuted || !bgmEnabled) return;
  const ctx = getCtx();
  if (!ctx || ctx.state !== 'running') return;
  const bus = getBgmBus(ctx);

  const idx = bgmStep % MELODY_STEPS.length;
  const mel = MELODY_STEPS[idx];
  const bass = BASS_STEPS[idx];

  if (mel) {
    // Warm music-box / kalimba pluck
    playBgmNote(ctx, bus, mel, 0.56, 'sine', 0.65);
    playBgmNote(ctx, bus, mel * 2, 0.24, 'sine', 0.14);
  }
  if (bass) {
    // Soft warm meadow pad bass
    playBgmNote(ctx, bus, bass, 1.35, 'triangle', 0.36);
  }
  bgmStep = (bgmStep + 1) % MELODY_STEPS.length;
}

export function startBgmIfAllowed() {
  if (typeof window === 'undefined' || isMuted || !bgmEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  getBgmBus(ctx);
  updateBgmGain();

  if (bgmRunning) return;
  bgmRunning = true;
  tickBgm();
  bgmTimer = window.setInterval(tickBgm, 360);
}

export function stopBgm() {
  bgmRunning = false;
  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
  updateBgmGain();
}

export function setBgmEnabled(enabled: boolean) {
  bgmEnabled = enabled;
  if (enabled && !isMuted) {
    startBgmIfAllowed();
  } else {
    stopBgm();
  }
}

export function getBgmEnabled(): boolean {
  return bgmEnabled;
}

export function setMuted(muted: boolean) {
  isMuted = muted;
  if (muted) {
    stopBgm();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } else if (bgmEnabled) {
    startBgmIfAllowed();
  }
}

export function getMuted(): boolean {
  return isMuted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainVal = 0.14,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick() {
  playTone(540, 0.08, 'triangle', 0.12, 0, 720);
}

export function playLetterPop(pitchOffset = 0) {
  const base = 460 + Math.min(pitchOffset, 10) * 32;
  playTone(base, 0.1, 'sine', 0.14, 0, base * 1.28);
}

export function playClueFound() {
  playTone(587.33, 0.12, 'sine', 0.13, 0);
  playTone(783.99, 0.14, 'sine', 0.14, 0.08);
  playTone(1046.5, 0.22, 'triangle', 0.14, 0.16);
}

export function playBackspace() {
  playTone(360, 0.09, 'triangle', 0.11, 0, 220);
}

export function playHint() {
  playTone(660, 0.12, 'sine', 0.12, 0);
  playTone(880, 0.18, 'sine', 0.12, 0.09);
}

export function playPoofHit() {
  playTone(220, 0.14, 'square', 0.11, 0, 90);
  playTone(523.25, 0.12, 'triangle', 0.14, 0.05);
  playTone(659.25, 0.14, 'triangle', 0.14, 0.12);
  playTone(783.99, 0.22, 'sine', 0.15, 0.19);
}

export function playSuperHit() {
  playTone(180, 0.24, 'sawtooth', 0.13, 0, 65);
  playTone(392.0, 0.12, 'square', 0.11, 0.03, 523.25);
  playTone(587.33, 0.16, 'triangle', 0.16, 0.11, 880);
  playTone(1046.5, 0.28, 'sine', 0.16, 0.2, 1318.5);
}

export function playClashParry() {
  playTone(980, 0.09, 'triangle', 0.15, 0, 1480);
  playTone(660, 0.14, 'square', 0.1, 0.05, 880);
  playTone(1320, 0.2, 'sine', 0.13, 0.09, 980);
}

export function playBotWarning() {
  playTone(440, 0.08, 'triangle', 0.08, 0, 560);
  playTone(560, 0.09, 'triangle', 0.08, 0.09, 680);
}

export function playWrongBoing() {
  playTone(270, 0.18, 'sawtooth', 0.09, 0, 150);
  playTone(190, 0.22, 'triangle', 0.11, 0.12, 120);
}

export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => playTone(n, 0.22, 'triangle', 0.15, i * 0.11));
}

export function speakWord(text: string) {
  if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.88;
  u.pitch = 1.05;

  bgmDuckCount += 1;
  updateBgmGain();

  const restore = () => {
    bgmDuckCount = Math.max(0, bgmDuckCount - 1);
    updateBgmGain();
  };
  u.onend = restore;
  u.onerror = restore;

  window.speechSynthesis.speak(u);
}
