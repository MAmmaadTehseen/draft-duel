export type SoundName =
  | 'cursor'
  | 'ban'
  | 'pick'
  | 'turn'
  | 'reason'
  | 'roofWon'
  | 'roofTied'
  | 'verdict'
  | 'letter'
  | 'nameSaved';

export interface SoundStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface SoundEffects {
  unlock(): void;
  play(name: SoundName, value?: number): void;
  toggleMuted(): boolean;
  isMuted(): boolean;
}

interface SoundOptions {
  readonly storage?: SoundStorage;
  readonly createContext?: () => AudioContext | null;
}

interface Voice {
  readonly output: GainNode;
  readonly sources: AudioScheduledSourceNode[];
}

const MUTED_KEY = 'draft-duel.muted';
const MAX_VOICES = 8;
const MASTER_LEVEL = 0.16;

export function createSoundEffects(options: SoundOptions = {}): SoundEffects {
  const storage = options.storage ?? safeStorage();
  const contextFactory = options.createContext ?? browserContext;
  let muted = readMuted(storage);
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let voices: Voice[] = [];

  function getContext(): AudioContext | null {
    if (context) return context;
    try {
      context = contextFactory();
      if (!context) return null;
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-8, context.currentTime);
      compressor.knee.setValueAtTime(0, context.currentTime);
      compressor.ratio.setValueAtTime(20, context.currentTime);
      compressor.attack.setValueAtTime(0.001, context.currentTime);
      compressor.release.setValueAtTime(0.12, context.currentTime);
      master = context.createGain();
      master.gain.setValueAtTime(MASTER_LEVEL, context.currentTime);
      master.connect(compressor);
      compressor.connect(context.destination);
      return context;
    } catch {
      context = null;
      master = null;
      return null;
    }
  }

  function unlock(): void {
    try {
      const audio = getContext();
      if (audio && audio.state !== 'running') void audio.resume().catch(() => undefined);
    } catch {
      // Audio is optional; failed browser implementations must not stop input.
    }
  }

  function play(name: SoundName, value = 0): void {
    if (muted) return;
    try {
      const audio = getContext();
      if (!audio || !master) return;
      const voice = createVoice(audio, master, voices);
      if (!voice) return;
      voices.push(voice);
      scheduleSound(audio, voice, name, value, () => {
        voices = voices.filter((active) => active !== voice);
      });
    } catch {
      // Audio APIs can fail independently of the rest of the game.
    }
  }

  function toggleMuted(): boolean {
    muted = !muted;
    if (muted && context) {
      for (const voice of voices) silenceVoice(context, voice);
      voices = [];
    }
    try {
      storage.setItem(MUTED_KEY, String(muted));
    } catch {
      // Keep mute usable for this session when storage is unavailable.
    }
    return muted;
  }

  return { unlock, play, toggleMuted, isMuted: () => muted };
}

function safeStorage(): SoundStorage {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem: () => undefined };
  }
}

function readMuted(storage: SoundStorage): boolean {
  try {
    return storage.getItem(MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

function browserContext(): AudioContext | null {
  try {
    const audioWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
    const Context = window.AudioContext ?? audioWindow.webkitAudioContext;
    return Context ? new Context() : null;
  } catch {
    return null;
  }
}

function createVoice(audio: AudioContext, destination: GainNode, active: Voice[]): Voice | null {
  while (active.length >= MAX_VOICES) {
    const oldest = active.shift();
    if (!oldest) break;
    silenceVoice(audio, oldest);
  }

  const output = audio.createGain();
  output.gain.setValueAtTime(1, audio.currentTime);
  output.connect(destination);
  return { output, sources: [] };
}

function silenceVoice(audio: AudioContext, voice: Voice): void {
  try {
    voice.output.gain.cancelScheduledValues(audio.currentTime);
    voice.output.gain.setValueAtTime(0, audio.currentTime);
  } catch {
    // Audio parameters may be unavailable after a context failure.
  }
  for (const source of voice.sources) {
    try {
      source.stop();
    } catch {
      // A source may already have ended.
    }
  }
  try {
    voice.output.disconnect();
  } catch {
    // A disconnected voice is already silent.
  }
}

function scheduleSound(
  audio: AudioContext,
  voice: Voice,
  name: SoundName,
  value: number,
  onEnded: () => void,
): void {
  const start = audio.currentTime + 0.005;
  const tones: readonly [number, number, OscillatorType, number][] = soundTones(name, value);
  for (const [frequency, duration, waveform, offset] of tones) {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const beginsAt = start + offset;
    const endsAt = beginsAt + duration;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, beginsAt);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(45, frequency * 0.62), endsAt);
    envelope.gain.setValueAtTime(0.001, beginsAt);
    envelope.gain.linearRampToValueAtTime(0.65, beginsAt + Math.min(0.015, duration / 4));
    envelope.gain.exponentialRampToValueAtTime(0.001, endsAt);
    oscillator.connect(envelope);
    envelope.connect(voice.output);
    oscillator.start(beginsAt);
    oscillator.stop(endsAt + 0.01);
    voice.sources.push(oscillator);
  }

  if (name === 'ban' || name === 'turn' || name === 'reason') {
    scheduleNoise(audio, voice, start, name === 'reason' ? 0.09 : 0.07);
  }

  let remaining = voice.sources.length;
  for (const source of voice.sources) {
    source.onended = () => {
      remaining -= 1;
      if (remaining === 0) {
        voice.output.disconnect();
        onEnded();
      }
    };
  }
}

function scheduleNoise(audio: AudioContext, voice: Voice, start: number, duration: number): void {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }

  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();
  const end = start + duration;
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1_800, start);
  envelope.gain.setValueAtTime(0.001, start);
  envelope.gain.linearRampToValueAtTime(0.3, start + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.001, end);
  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(voice.output);
  source.start(start);
  source.stop(end + 0.01);
  voice.sources.push(source);
}

function soundTones(name: SoundName, value: number): readonly [number, number, OscillatorType, number][] {
  switch (name) {
    case 'cursor': return [[920, 0.065, 'triangle', 0]];
    case 'ban': return [[145, 0.22, 'triangle', 0], [92, 0.2, 'sine', 0.025]];
    case 'pick': return [[392, 0.3, 'triangle', 0], [587, 0.23, 'sine', 0.07]];
    case 'turn': return [[value === 1 ? 330 : 245, 0.11, 'triangle', 0]];
    case 'reason': return [[320 + Math.max(0, value) * 38, 0.24, 'triangle', 0], [640 + Math.max(0, value) * 24, 0.18, 'sine', 0.025]];
    case 'roofWon': return [[392, 0.38, 'triangle', 0], [523, 0.34, 'sine', 0.08], [659, 0.3, 'triangle', 0.16]];
    case 'roofTied': return [[294, 0.28, 'triangle', 0], [294, 0.28, 'sine', 0.09]];
    case 'verdict': return [[392, 0.5, 'triangle', 0], [494, 0.48, 'sine', 0.13], [587, 0.46, 'triangle', 0.26], [784, 0.4, 'sine', 0.39]];
    case 'letter': return [[value, 0.085, 'triangle', 0]];
    case 'nameSaved': return [[440, 0.42, 'triangle', 0], [554, 0.38, 'sine', 0.07], [659, 0.34, 'triangle', 0.14]];
  }
}