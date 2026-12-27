let audioCtx: AudioContext | null = null;
let enabled = true;

function ctx(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundEnabled(value: boolean) {
  enabled = value;
}

function playTone(
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.14,
  delay = 0,
) {
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(gainPeak, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export const sfx = {
  click: () => playTone(560, 420, 0.055, 'sine', 0.06),
  buy: () => {
    playTone(587, 880, 0.09, 'triangle', 0.09, 0);
    playTone(880, 1175, 0.14, 'triangle', 0.08, 0.07);
  },
  slash: (electric = false) => {
    playTone(electric ? 920 : 380, electric ? 220 : 120, 0.11, electric ? 'sawtooth' : 'triangle', 0.1);
  },
  hit: () => playTone(160, 62, 0.11, 'square', 0.09),
  dash: () => playTone(320, 740, 0.1, 'sine', 0.08),
  coin: () => {
    playTone(987, 1318, 0.08, 'sine', 0.07, 0);
    playTone(1318, 1568, 0.11, 'sine', 0.06, 0.05);
  },
  tea: () => {
    playTone(392, 523, 0.15, 'sine', 0.08, 0);
    playTone(523, 659, 0.2, 'sine', 0.07, 0.09);
  },
  khaledBoom: () => {
    playTone(130, 32, 0.55, 'sawtooth', 0.22, 0);
    playTone(90, 24, 0.68, 'square', 0.14, 0.04);
  },
  youssefStrike: () => {
    playTone(1100, 310, 0.12, 'sawtooth', 0.11, 0);
    playTone(1320, 260, 0.13, 'triangle', 0.11, 0.09);
    playTone(1480, 220, 0.16, 'sawtooth', 0.12, 0.18);
  },
  muhammadShield: () => {
    playTone(293, 440, 0.22, 'triangle', 0.12, 0);
    playTone(440, 587, 0.3, 'sine', 0.11, 0.08);
  },
  baytBless: () => {
    playTone(330, 392, 0.25, 'sine', 0.1, 0);
    playTone(440, 523, 0.28, 'sine', 0.09, 0.09);
    playTone(587, 659, 0.36, 'triangle', 0.09, 0.18);
  },
  finisher: () => {
    playTone(220, 48, 0.65, 'sawtooth', 0.22, 0);
    playTone(880, 220, 0.28, 'triangle', 0.14, 0.12);
    playTone(1175, 440, 0.45, 'sine', 0.14, 0.26);
  },
  levelUp: () => {
    playTone(440, 554, 0.14, 'triangle', 0.1, 0);
    playTone(554, 659, 0.16, 'triangle', 0.1, 0.1);
    playTone(659, 880, 0.28, 'triangle', 0.11, 0.2);
  },
  wave: () => {
    playTone(840, 180, 0.34, 'sawtooth', 0.11, 0);
    playTone(620, 260, 0.28, 'triangle', 0.08, 0.05);
  },
  lantern: () => {
    playTone(784, 1046, 0.14, 'sine', 0.11, 0);
    playTone(1046, 1396, 0.22, 'sine', 0.09, 0.08);
  },
  goal: () => {
    playTone(523, 659, 0.16, 'triangle', 0.12, 0);
    playTone(659, 784, 0.16, 'triangle', 0.12, 0.1);
    playTone(784, 1046, 0.36, 'triangle', 0.14, 0.2);
  },
};
