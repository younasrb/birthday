type ConfettiListener = (x?: number, y?: number, count?: number) => void;

const listeners = new Set<ConfettiListener>();

export function subscribeConfetti(listener: ConfettiListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function triggerConfetti(x?: number, y?: number, count = 140): void {
  listeners.forEach((fn) => fn(x, y, count));
}

export type FireworksIntensity = 'standard' | 'grand';
type FireworksListener = (intensity: FireworksIntensity) => void;

const fireworksListeners = new Set<FireworksListener>();

export function subscribeFireworks(listener: FireworksListener): () => void {
  fireworksListeners.add(listener);
  return () => {
    fireworksListeners.delete(listener);
  };
}

export function triggerFireworksShow(intensity: FireworksIntensity = 'grand'): void {
  fireworksListeners.forEach((fn) => fn(intensity));
}

// Web Audio API Happy Birthday melody synthesizer
let audioCtx: AudioContext | null = null;
let activeTimer: number | null = null;
let activeOscillators: OscillatorNode[] = [];

const HAPPY_BIRTHDAY_NOTES: [number, number][] = [
  [261.63, 0.5],
  [261.63, 0.25],
  [293.66, 1],
  [261.63, 1],
  [349.23, 1],
  [329.63, 2],
  [261.63, 0.5],
  [261.63, 0.25],
  [293.66, 1],
  [261.63, 1],
  [392.0, 1],
  [349.23, 2],
  [261.63, 0.5],
  [261.63, 0.25],
  [523.25, 1],
  [440.0, 1],
  [349.23, 1],
  [329.63, 1],
  [293.66, 2],
  [466.16, 0.5],
  [466.16, 0.25],
  [440.0, 1],
  [349.23, 1],
  [392.0, 1],
  [349.23, 2],
];

export function stopBirthdaySong(): void {
  if (activeTimer !== null) {
    window.clearTimeout(activeTimer);
    activeTimer = null;
  }
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // already stopped
    }
  });
  activeOscillators = [];
}

export function playBirthdaySong(onEnded?: () => void): boolean {
  stopBirthdaySong();
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    let t = audioCtx.currentTime + 0.08;
    const start = t;

    HAPPY_BIRTHDAY_NOTES.forEach(([freq, beats]) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + beats * 0.45);
      osc.start(t);
      osc.stop(t + beats * 0.45);
      activeOscillators.push(osc);
      t += beats * 0.45;
    });

    activeTimer = window.setTimeout(() => {
      activeOscillators = [];
      activeTimer = null;
      onEnded?.();
    }, (t - start) * 1000 + 100);

    return true;
  } catch {
    onEnded?.();
    return false;
  }
}

export function playMeowSound(): void {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime + 0.01;
    // Slight pitch variation each click for a natural, playful kitten voice
    const pitchShift = 0.94 + Math.random() * 0.14;

    const mainOsc = audioCtx.createOscillator();
    const harmonicOsc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const voiceGain = audioCtx.createGain();
    const harmonicGain = audioCtx.createGain();

    mainOsc.type = 'triangle';
    harmonicOsc.type = 'sine';

    // Vocal "mee-ow" pitch contour
    mainOsc.frequency.setValueAtTime(580 * pitchShift, now);
    mainOsc.frequency.exponentialRampToValueAtTime(910 * pitchShift, now + 0.12);
    mainOsc.frequency.exponentialRampToValueAtTime(790 * pitchShift, now + 0.22);
    mainOsc.frequency.exponentialRampToValueAtTime(470 * pitchShift, now + 0.4);

    harmonicOsc.frequency.setValueAtTime(1160 * pitchShift, now);
    harmonicOsc.frequency.exponentialRampToValueAtTime(1820 * pitchShift, now + 0.12);
    harmonicOsc.frequency.exponentialRampToValueAtTime(940 * pitchShift, now + 0.4);
    harmonicGain.gain.setValueAtTime(0.28, now);

    // Formant bandpass/lowpass sweep ("ee" -> "aa" -> "oo")
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.2, now);
    filter.frequency.setValueAtTime(1350, now);
    filter.frequency.exponentialRampToValueAtTime(2450, now + 0.13);
    filter.frequency.exponentialRampToValueAtTime(880, now + 0.4);

    // Smooth expressive envelope
    voiceGain.gain.setValueAtTime(0.001, now);
    voiceGain.gain.linearRampToValueAtTime(0.24, now + 0.055);
    voiceGain.gain.setValueAtTime(0.22, now + 0.2);
    voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    mainOsc.connect(filter);
    harmonicOsc.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(voiceGain);
    voiceGain.connect(audioCtx.destination);

    mainOsc.start(now);
    harmonicOsc.start(now);
    mainOsc.stop(now + 0.44);
    harmonicOsc.stop(now + 0.44);

    // Delicate festive sparkle chime right after the meow
    const chime = audioCtx.createOscillator();
    const chimeGain = audioCtx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(1567.98, now + 0.22); // G6
    chime.frequency.setValueAtTime(2093.0, now + 0.31); // C7
    chimeGain.gain.setValueAtTime(0.001, now + 0.22);
    chimeGain.gain.linearRampToValueAtTime(0.06, now + 0.24);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    chime.connect(chimeGain);
    chimeGain.connect(audioCtx.destination);
    chime.start(now + 0.22);
    chime.stop(now + 0.58);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function playPopSound(): void {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const pitchVar = 0.9 + Math.random() * 0.25;

    // 1. Snappy pitch-drop "bloop-pop" core
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480 * pitchVar, now);
    osc.frequency.exponentialRampToValueAtTime(110 * pitchVar, now + 0.065);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.32, now + 0.008);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.08);

    // 2. Crisp air-burst snap (short filtered white noise)
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.055);
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1750 * pitchVar, now);
    bandpass.Q.setValueAtTime(1.4, now);

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.28, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noise.start(now);
    noise.stop(now + 0.055);

    // 3. Playful tiny sparkle chime
    const ping = audioCtx.createOscillator();
    const pingGain = audioCtx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(1320 * pitchVar, now + 0.015);
    ping.frequency.exponentialRampToValueAtTime(1980 * pitchVar, now + 0.09);
    pingGain.gain.setValueAtTime(0.001, now + 0.015);
    pingGain.gain.linearRampToValueAtTime(0.08, now + 0.025);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    ping.connect(pingGain);
    pingGain.connect(audioCtx.destination);
    ping.start(now + 0.015);
    ping.stop(now + 0.15);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

const FIREWORKS_AUDIO_URL = '/fireworks-fizzle.mp3?v=2';
let fireworksTemplateAudio: HTMLAudioElement | null = null;

function getFireworksTemplate(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!fireworksTemplateAudio) {
    fireworksTemplateAudio = new Audio(FIREWORKS_AUDIO_URL);
    fireworksTemplateAudio.preload = 'auto';
  }
  return fireworksTemplateAudio;
}

export function playFireworksFizzleSound(): void {
  try {
    const template = getFireworksTemplate();
    const audio = template
      ? (template.cloneNode(true) as HTMLAudioElement)
      : new Audio(FIREWORKS_AUDIO_URL);
    audio.volume = 0.8;
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback to Web Audio pop if MP3 playback is blocked or unavailable
        playPopSound();
      });
    }
  } catch {
    playPopSound();
  }
}
