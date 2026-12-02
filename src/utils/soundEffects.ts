export const SOUND_STORAGE_KEY = 'blue_trace_sound_enabled_v1';
export const AMBIENT_MODE_STORAGE_KEY = 'blue_trace_ambient_mode_v1';

export type AmbientSoundMode = 'nature' | 'water' | 'birds' | 'off';

export type AudioEngineStatus = 'off' | 'starting' | 'playing' | 'error';

export interface AudioStatusSnapshot {
  status: AudioEngineStatus;
  mode: AmbientSoundMode;
  soundEnabled: boolean;
  errorMessage: string | null;
}

export interface AmbientModeOption {
  id: AmbientSoundMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const AMBIENT_MODE_OPTIONS: AmbientModeOption[] = [
  {
    id: 'nature',
    label: 'Suối & Chim Quảng Ninh',
    shortLabel: 'Suối & Chim',
    description: 'Tiếng nước chảy nhẹ hòa cùng chim hót rừng vịnh',
  },
  {
    id: 'water',
    label: 'Tiếng nước chảy nhẹ',
    shortLabel: 'Nước chảy',
    description: 'Dòng suối Ba Chẽ và sóng êm vịnh Hạ Long',
  },
  {
    id: 'birds',
    label: 'Tiếng chim hót Quảng Ninh',
    shortLabel: 'Chim hót',
    description: 'Tiếng chim rừng ngập mặn Đồng Rui & Bái Tử Long',
  },
  {
    id: 'off',
    label: 'Tắt âm thanh',
    shortLabel: 'Tắt âm',
    description: 'Tắt nhạc nền và hiệu ứng tương tác',
  },
];

let inMemorySoundEnabled = true;
let inMemoryAmbientMode: AmbientSoundMode = 'nature';
let currentEngineStatus: AudioEngineStatus = 'off';
let currentErrorMessage: string | null = null;
let autoUnlockListenersAttached = false;

const preferenceListeners = new Set<() => void>();

function notifyPreferenceListeners(): void {
  preferenceListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore listener errors
    }
  });
}

export function subscribeAudioPreferences(listener: () => void): () => void {
  preferenceListeners.add(listener);
  return () => {
    preferenceListeners.delete(listener);
  };
}

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') {
    return inMemorySoundEnabled;
  }
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    if (raw === '1' || raw === 'true') return true;
    return inMemorySoundEnabled;
  } catch {
    return inMemorySoundEnabled;
  }
}

export function getAmbientSoundMode(): AmbientSoundMode {
  if (typeof window === 'undefined') {
    return inMemoryAmbientMode;
  }
  try {
    const raw = window.localStorage.getItem(AMBIENT_MODE_STORAGE_KEY);
    if (raw === 'nature' || raw === 'water' || raw === 'birds' || raw === 'off') {
      return raw;
    }
    return inMemoryAmbientMode;
  } catch {
    return inMemoryAmbientMode;
  }
}

export function getAudioStatusSnapshot(): AudioStatusSnapshot {
  const mode = getAmbientSoundMode();
  const soundEnabled = isSoundEnabled();
  return {
    status: currentEngineStatus,
    mode,
    soundEnabled,
    errorMessage: currentErrorMessage,
  };
}

export function setSoundEnabled(enabled: boolean): boolean {
  inMemorySoundEnabled = Boolean(enabled);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        SOUND_STORAGE_KEY,
        inMemorySoundEnabled ? '1' : '0'
      );
    } catch {
      // Ignore storage errors
    }
  }
  notifyPreferenceListeners();
  return inMemorySoundEnabled;
}

export function toggleSoundEnabled(): boolean {
  const next = !isSoundEnabled();
  if (!next) {
    disableAudio();
    return false;
  }
  setSoundEnabled(true);
  return true;
}

export function isAmbientActive(): boolean {
  return isSoundEnabled() && getAmbientSoundMode() !== 'off';
}

// ---------------------------------------------------------------------------
// PCM WAV Generator + HTMLAudioElement Media-Session Engine (iOS/Android Safe)
// ---------------------------------------------------------------------------

function encodePcm16MonoWavDataUri(samples: Float32Array, sampleRate: number): string {
  const numSamples = samples.length;
  const dataBytes = numSamples * 2;
  const bytes = new Uint8Array(44 + dataBytes);
  const view = new DataView(bytes.buffer);

  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) {
      bytes[offset + i] = text.charCodeAt(i);
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(36, 'data');
  view.setUint32(40, dataBytes, true);

  for (let i = 0; i < numSamples; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    const int16 = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
    view.setInt16(44 + i * 2, int16, true);
  }

  // Convert Uint8Array in chunks to avoid call-stack limits
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

let cachedStreamWavUri: string | null = null;
let cachedSilentWavUri: string | null = null;
let cachedTinhWavUri: string | null = null;
let cachedDropWavUri: string | null = null;

function getSilentKeepAliveWavDataUri(): string {
  if (cachedSilentWavUri) return cachedSilentWavUri;
  const sampleRate = 8000;
  const durationSec = 1.0;
  const total = Math.floor(sampleRate * durationSec);
  const out = new Float32Array(total);
  // Near-zero amplitude keepalive so iOS keeps AVAudioSession in 'playback'
  for (let i = 0; i < total; i += 1) {
    out[i] = i % 2 === 0 ? 0.0001 : -0.0001;
  }
  cachedSilentWavUri = encodePcm16MonoWavDataUri(out, sampleRate);
  return cachedSilentWavUri;
}

function getStreamWavDataUri(): string {
  if (cachedStreamWavUri) return cachedStreamWavUri;
  const sampleRate = 11025;
  const durationSec = 2.6;
  const total = Math.floor(sampleRate * durationSec);
  const raw = new Float32Array(total);

  // Deterministic smooth warm stream texture (audible on phone speakers 450Hz-2200Hz)
  let seed = 1337;
  let lp = 0;
  let bp1 = 0;
  let bp2 = 0;

  for (let i = 0; i < total; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    // Soft pink-like lowpass + two mid-band water formants
    lp = lp * 0.86 + white * 0.14;
    bp1 = bp1 * 0.72 + (white - lp) * 0.28;
    const mod = 0.75 + 0.25 * Math.sin((2 * Math.PI * i * 2) / total);
    bp2 = bp2 * 0.56 + white * 0.16;
    raw[i] = (lp * 0.55 + bp1 * 0.42 + bp2 * 0.18) * mod * 0.48;
  }

  // Crossfade first & last 1200 samples for click-free loop
  const fade = 1200;
  const out = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    out[i] = raw[i];
  }
  for (let i = 0; i < fade; i += 1) {
    const t = i / fade;
    const tailIdx = total - fade + i;
    const blended = raw[i] * t + raw[tailIdx] * (1 - t);
    out[i] = blended;
    out[tailIdx] = raw[tailIdx] * t + raw[i] * (1 - t);
  }

  cachedStreamWavUri = encodePcm16MonoWavDataUri(out, sampleRate);
  return cachedStreamWavUri;
}

function getTinhWavDataUri(): string {
  if (cachedTinhWavUri) return cachedTinhWavUri;
  const sampleRate = 22050;
  const durationSec = 0.52;
  const total = Math.floor(sampleRate * durationSec);
  const out = new Float32Array(total);

  for (let i = 0; i < total; i += 1) {
    const t = i / sampleRate;
    const env1 = Math.min(1, t / 0.004) * Math.exp(-t * 7.2);
    const note1 =
      (Math.sin(2 * Math.PI * 1318.51 * t) * 0.6 +
        Math.sin(2 * Math.PI * 2637.02 * t) * 0.22) *
      env1;

    const t2 = t - 0.075;
    let note2 = 0;
    if (t2 >= 0) {
      const env2 = Math.min(1, t2 / 0.004) * Math.exp(-t2 * 5.8);
      note2 =
        (Math.sin(2 * Math.PI * 1975.53 * t2) * 0.55 +
          Math.sin(2 * Math.PI * 2637.02 * t2) * 0.2) *
        env2;
    }

    out[i] = (note1 + note2) * 0.45;
  }

  cachedTinhWavUri = encodePcm16MonoWavDataUri(out, sampleRate);
  return cachedTinhWavUri;
}

function getDropWavDataUri(): string {
  if (cachedDropWavUri) return cachedDropWavUri;
  const sampleRate = 22050;
  const durationSec = 0.14;
  const total = Math.floor(sampleRate * durationSec);
  const out = new Float32Array(total);
  let phase = 0;

  for (let i = 0; i < total; i += 1) {
    const t = i / sampleRate;
    const freq = 760 + 620 * Math.min(1, t / 0.08);
    phase += (2 * Math.PI * freq) / sampleRate;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 24);
    out[i] = Math.sin(phase) * env * 0.42;
  }

  cachedDropWavUri = encodePcm16MonoWavDataUri(out, sampleRate);
  return cachedDropWavUri;
}

// ---------------------------------------------------------------------------
// Native Zero-Dependency WebAudio Graph + HTML5 Media Fallback
// ---------------------------------------------------------------------------

type WebAudioContextConstructor = new (options?: AudioContextOptions) => AudioContext;

interface NativeAudioGraph {
  ctx: AudioContext;
  compressor: DynamicsCompressorNode;
  masterGain: GainNode;
  waterBus: GainNode;
  birdBus: GainNode;
  noiseBuffer: AudioBuffer;
  streamDeepSrc: AudioBufferSourceNode | null;
  streamSparkleSrc: AudioBufferSourceNode | null;
  breezeSrc: AudioBufferSourceNode | null;
  lfoDeep: OscillatorNode | null;
  lfoSparkle: OscillatorNode | null;
  filterDeep: BiquadFilterNode;
  filterSparkle: BiquadFilterNode;
  continuousStarted: boolean;
}

let nativeAudioCtx: AudioContext | null = null;
let graph: NativeAudioGraph | null = null;
let ambientAudioEl: HTMLAudioElement | null = null;
let ambientAudioKind: 'stream' | 'silent' | null = null;
let sfxAudioEl: HTMLAudioElement | null = null;
let startOperationLock = false;
let birdTimerId: number | null = null;
let dropletTimerId: number | null = null;
let visibilityWired = false;
let ambientCurrentlyPlaying = false;
let pendingStartupSfx: Array<() => void> = [];

export function isAmbientPlaying(): boolean {
  return ambientCurrentlyPlaying && currentEngineStatus === 'playing';
}

function getAudioContextConstructor(): WebAudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: WebAudioContextConstructor;
    webkitAudioContext?: WebAudioContextConstructor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Sets iOS 17+ audioSession to 'playback' so WebAudio bypasses the physical
 * iPhone Ring/Silent switch when supported.
 */
function configureIosAudioSessionSync(): void {
  if (typeof navigator === 'undefined') return;
  try {
    const nav = navigator as unknown as {
      audioSession?: { type: string };
    };
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore on browsers without navigator.audioSession
  }
}

function ensureAmbientAudioElementSync(
  kind: 'stream' | 'silent' = 'stream'
): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!ambientAudioEl) {
    ambientAudioEl = new Audio();
    ambientAudioEl.loop = true;
    ambientAudioEl.preload = 'auto';
    ambientAudioEl.setAttribute('playsinline', 'true');
    ambientAudioEl.setAttribute('webkit-playsinline', 'true');
  }
  if (ambientAudioKind !== kind) {
    ambientAudioKind = kind;
    ambientAudioEl.src =
      kind === 'stream' ? getStreamWavDataUri() : getSilentKeepAliveWavDataUri();
    ambientAudioEl.volume = kind === 'stream' ? 0.36 : 0.01;
  }
  return ambientAudioEl;
}

function playHtmlSfxUri(uri: string, volume = 0.55): void {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
  try {
    if (!sfxAudioEl) {
      sfxAudioEl = new Audio();
      sfxAudioEl.preload = 'auto';
      sfxAudioEl.setAttribute('playsinline', 'true');
      sfxAudioEl.setAttribute('webkit-playsinline', 'true');
    }
    sfxAudioEl.pause();
    sfxAudioEl.src = uri;
    sfxAudioEl.currentTime = 0;
    sfxAudioEl.volume = volume;
    void sfxAudioEl.play().catch(() => undefined);
  } catch {
    // Ignore fallback errors
  }
}

/**
 * Kept as a safe no-op for API compatibility. All synthesis is native and instant.
 */
export function prewarmAudioEngine(): void {
  // No external async bundle needed; native WebAudio + WAV runs synchronously on tap.
}

function buildWaterNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const sampleRate = ctx.sampleRate || 44100;
  const length = sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  // Seamless pink-ish noise buffer
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.45));
  }

  // Click-free loop fade at edges
  const fade = Math.min(2048, Math.floor(length / 8));
  for (let i = 0; i < fade; i += 1) {
    const t = i / fade;
    const endIdx = length - fade + i;
    const a = data[i];
    const b = data[endIdx];
    data[i] = a * t + b * (1 - t);
    data[endIdx] = b * t + a * (1 - t);
  }

  return buffer;
}

function ensureNativeGraphSync(ctx: AudioContext): NativeAudioGraph {
  if (graph && graph.ctx === ctx) {
    return graph;
  }

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(4, ctx.currentTime);
  compressor.attack.setValueAtTime(0.005, ctx.currentTime);
  compressor.release.setValueAtTime(0.15, ctx.currentTime);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.92, ctx.currentTime);
  masterGain.connect(compressor);
  compressor.connect(ctx.destination);

  const waterBus = ctx.createGain();
  waterBus.gain.setValueAtTime(0, ctx.currentTime);
  waterBus.connect(masterGain);

  const filterDeep = ctx.createBiquadFilter();
  filterDeep.type = 'bandpass';
  filterDeep.frequency.setValueAtTime(520, ctx.currentTime);
  filterDeep.Q.setValueAtTime(0.85, ctx.currentTime);
  const gainDeep = ctx.createGain();
  gainDeep.gain.setValueAtTime(0.36, ctx.currentTime);
  filterDeep.connect(gainDeep);
  gainDeep.connect(waterBus);

  const filterSparkle = ctx.createBiquadFilter();
  filterSparkle.type = 'bandpass';
  filterSparkle.frequency.setValueAtTime(1650, ctx.currentTime);
  filterSparkle.Q.setValueAtTime(1.2, ctx.currentTime);
  const gainSparkle = ctx.createGain();
  gainSparkle.gain.setValueAtTime(0.24, ctx.currentTime);
  filterSparkle.connect(gainSparkle);
  gainSparkle.connect(waterBus);

  const birdBus = ctx.createGain();
  birdBus.gain.setValueAtTime(0, ctx.currentTime);
  birdBus.connect(masterGain);

  const noiseBuffer = buildWaterNoiseBuffer(ctx);

  graph = {
    ctx,
    compressor,
    masterGain,
    waterBus,
    birdBus,
    noiseBuffer,
    streamDeepSrc: null,
    streamSparkleSrc: null,
    breezeSrc: null,
    lfoDeep: null,
    lfoSparkle: null,
    filterDeep,
    filterSparkle,
    continuousStarted: false,
  };

  return graph;
}

function startContinuousSources(): void {
  if (
    !graph ||
    graph.continuousStarted ||
    graph.ctx.state !== 'running'
  ) {
    return;
  }

  const { ctx, noiseBuffer, filterDeep, filterSparkle, birdBus } = graph;
  const now = ctx.currentTime;

  try {
    const streamDeepSrc = ctx.createBufferSource();
    streamDeepSrc.buffer = noiseBuffer;
    streamDeepSrc.loop = true;
    streamDeepSrc.connect(filterDeep);
    streamDeepSrc.start(now);

    const streamSparkleSrc = ctx.createBufferSource();
    streamSparkleSrc.buffer = noiseBuffer;
    streamSparkleSrc.loop = true;
    streamSparkleSrc.connect(filterSparkle);
    streamSparkleSrc.start(now, 0.7);

    const lfoDeep = ctx.createOscillator();
    lfoDeep.type = 'sine';
    lfoDeep.frequency.setValueAtTime(0.14, now);
    const lfoDeepGain = ctx.createGain();
    lfoDeepGain.gain.setValueAtTime(180, now);
    lfoDeep.connect(lfoDeepGain);
    lfoDeepGain.connect(filterDeep.frequency);
    lfoDeep.start(now);

    const lfoSparkle = ctx.createOscillator();
    lfoSparkle.type = 'sine';
    lfoSparkle.frequency.setValueAtTime(0.22, now);
    const lfoSparkleGain = ctx.createGain();
    lfoSparkleGain.gain.setValueAtTime(480, now);
    lfoSparkle.connect(lfoSparkleGain);
    lfoSparkleGain.connect(filterSparkle.frequency);
    lfoSparkle.start(now);

    const breezeSrc = ctx.createBufferSource();
    breezeSrc.buffer = noiseBuffer;
    breezeSrc.loop = true;
    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.setValueAtTime(620, now);
    breezeFilter.Q.setValueAtTime(0.8, now);
    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(0.18, now);
    breezeSrc.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(birdBus);
    breezeSrc.start(now, 1.3);

    graph.streamDeepSrc = streamDeepSrc;
    graph.streamSparkleSrc = streamSparkleSrc;
    graph.lfoDeep = lfoDeep;
    graph.lfoSparkle = lfoSparkle;
    graph.breezeSrc = breezeSrc;
    graph.continuousStarted = true;
  } catch {
    // Safe fallback if nodes cannot start
  }
}

function stopContinuousSources(): void {
  stopBirdLoop();
  stopDropletLoop();
  if (!graph || !graph.continuousStarted) return;

  const stopNode = (node: AudioScheduledSourceNode | null) => {
    if (!node) return;
    try {
      node.stop();
      node.disconnect();
    } catch {
      // Ignore already stopped
    }
  };

  stopNode(graph.streamDeepSrc);
  stopNode(graph.streamSparkleSrc);
  stopNode(graph.breezeSrc);
  stopNode(graph.lfoDeep);
  stopNode(graph.lfoSparkle);

  graph.streamDeepSrc = null;
  graph.streamSparkleSrc = null;
  graph.breezeSrc = null;
  graph.lfoDeep = null;
  graph.lfoSparkle = null;
  graph.continuousStarted = false;
}

function wireVisibilityWatcher(): void {
  if (typeof document === 'undefined' || visibilityWired) return;
  visibilityWired = true;
  document.addEventListener('visibilitychange', () => {
    if (
      document.visibilityState === 'visible' &&
      isSoundEnabled() &&
      getAmbientSoundMode() !== 'off' &&
      currentEngineStatus === 'playing'
    ) {
      if (nativeAudioCtx && nativeAudioCtx.state !== 'running') {
        void nativeAudioCtx
          .resume()
          .then(() => {
            if (nativeAudioCtx?.state === 'running') {
              syncAmbientLayers();
            }
          })
          .catch(() => {
            currentEngineStatus = 'error';
            currentErrorMessage =
              'Trình duyệt tạm khóa âm thanh nền. Chạm "Thử lại" để tiếp tục.';
            ambientCurrentlyPlaying = false;
            notifyPreferenceListeners();
          });
      }
      if (ambientAudioEl && ambientAudioEl.paused) {
        void ambientAudioEl.play().catch(() => undefined);
      }
    }
  });
}

function scheduleToneBurst(
  active: NativeAudioGraph,
  options: {
    type?: OscillatorType;
    startFreq: number;
    endFreq?: number;
    startTime: number;
    duration: number;
    peakGain: number;
    destination?: AudioNode;
  }
): void {
  const { ctx, masterGain } = active;
  const dest = options.destination ?? masterGain;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(options.startFreq, options.startTime);
  if (options.endFreq && options.endFreq !== options.startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, options.endFreq),
      options.startTime + options.duration * 0.85
    );
  }

  gain.gain.setValueAtTime(0.0001, options.startTime);
  gain.gain.linearRampToValueAtTime(options.peakGain, options.startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    options.startTime + options.duration
  );

  osc.connect(gain);
  gain.connect(dest);
  osc.start(options.startTime);
  osc.stop(options.startTime + options.duration + 0.02);
}

function triggerQuangNinhBirdMotif(activeGraph: NativeAudioGraph): void {
  const { ctx, birdBus } = activeGraph;
  if (ctx.state !== 'running') return;
  const now = ctx.currentTime + 0.02;
  const motifIndex = Math.floor(Math.random() * 5);

  try {
    if (motifIndex === 0) {
      scheduleToneBurst(activeGraph, {
        startFreq: 2080,
        endFreq: 2740,
        startTime: now,
        duration: 0.12,
        peakGain: 0.34,
        destination: birdBus,
      });
      scheduleToneBurst(activeGraph, {
        startFreq: 2320,
        endFreq: 3120,
        startTime: now + 0.16,
        duration: 0.13,
        peakGain: 0.36,
        destination: birdBus,
      });
      scheduleToneBurst(activeGraph, {
        startFreq: 2820,
        endFreq: 3480,
        startTime: now + 0.34,
        duration: 0.18,
        peakGain: 0.3,
        destination: birdBus,
      });
    } else if (motifIndex === 1) {
      scheduleToneBurst(activeGraph, {
        startFreq: 3180,
        endFreq: 2260,
        startTime: now,
        duration: 0.16,
        peakGain: 0.32,
        destination: birdBus,
      });
      scheduleToneBurst(activeGraph, {
        startFreq: 2520,
        endFreq: 3280,
        startTime: now + 0.24,
        duration: 0.13,
        peakGain: 0.34,
        destination: birdBus,
      });
    } else if (motifIndex === 2) {
      scheduleToneBurst(activeGraph, {
        startFreq: 1840,
        endFreq: 2320,
        startTime: now,
        duration: 0.18,
        peakGain: 0.3,
        destination: birdBus,
      });
      scheduleToneBurst(activeGraph, {
        startFreq: 2200,
        endFreq: 1720,
        startTime: now + 0.3,
        duration: 0.2,
        peakGain: 0.28,
        destination: birdBus,
      });
    } else if (motifIndex === 3) {
      scheduleToneBurst(activeGraph, {
        startFreq: 2980,
        endFreq: 3640,
        startTime: now,
        duration: 0.085,
        peakGain: 0.32,
        destination: birdBus,
      });
      scheduleToneBurst(activeGraph, {
        startFreq: 3160,
        endFreq: 3820,
        startTime: now + 0.14,
        duration: 0.095,
        peakGain: 0.34,
        destination: birdBus,
      });
    } else {
      [0, 0.1, 0.2, 0.31].forEach((offset, idx) => {
        const startFreq = idx % 2 === 0 ? 2480 : 2940;
        const endFreq = idx % 2 === 0 ? 2980 : 2540;
        scheduleToneBurst(activeGraph, {
          startFreq,
          endFreq,
          startTime: now + offset,
          duration: 0.08,
          peakGain: 0.28,
          destination: birdBus,
        });
      });
    }
  } catch {
    // Ignore synth overlaps
  }
}

function stopBirdLoop(): void {
  if (typeof window !== 'undefined' && birdTimerId !== null) {
    window.clearTimeout(birdTimerId);
    birdTimerId = null;
  }
}

function startBirdLoop(immediate = false): void {
  if (typeof window === 'undefined' || birdTimerId !== null) return;

  const scheduleNext = (initialDelayMs?: number) => {
    const delayMs =
      initialDelayMs ?? Math.round(1900 + Math.random() * 2400);
    birdTimerId = window.setTimeout(() => {
      birdTimerId = null;
      const mode = getAmbientSoundMode();
      if (
        graph &&
        currentEngineStatus === 'playing' &&
        isSoundEnabled() &&
        (mode === 'nature' || mode === 'birds')
      ) {
        triggerQuangNinhBirdMotif(graph);
        scheduleNext();
      }
    }, delayMs);
  };

  scheduleNext(immediate ? 220 : 650);
}

function stopDropletLoop(): void {
  if (typeof window !== 'undefined' && dropletTimerId !== null) {
    window.clearTimeout(dropletTimerId);
    dropletTimerId = null;
  }
}

function startDropletLoop(): void {
  if (typeof window === 'undefined' || dropletTimerId !== null) return;

  const scheduleNext = (initialDelayMs?: number) => {
    const delayMs =
      initialDelayMs ?? Math.round(1100 + Math.random() * 1700);
    dropletTimerId = window.setTimeout(() => {
      dropletTimerId = null;
      const mode = getAmbientSoundMode();
      if (
        graph &&
        graph.ctx.state === 'running' &&
        currentEngineStatus === 'playing' &&
        isSoundEnabled() &&
        (mode === 'nature' || mode === 'water')
      ) {
        const pitch = 920 + Math.random() * 560;
        scheduleToneBurst(graph, {
          startFreq: pitch,
          endFreq: pitch * 1.38,
          startTime: graph.ctx.currentTime + 0.01,
          duration: 0.075,
          peakGain: 0.14,
          destination: graph.waterBus,
        });
        scheduleNext();
      }
    }, delayMs);
  };

  scheduleNext(700);
}

function syncAmbientLayers(): void {
  const soundOn = isSoundEnabled() && currentEngineStatus === 'playing';
  const mode = getAmbientSoundMode();

  const wantWater = soundOn && (mode === 'nature' || mode === 'water');
  const wantBirds = soundOn && (mode === 'nature' || mode === 'birds');

  // Keep HTML5 <audio> synced both as iOS silent-switch bypass and warm audible stream layer
  if (ambientAudioEl) {
    if (soundOn && mode !== 'off') {
      const desiredKind: 'stream' | 'silent' = wantWater ? 'stream' : 'silent';
      ensureAmbientAudioElementSync(desiredKind);
      ambientAudioEl.volume = wantWater ? 0.36 : 0.01;
      if (ambientAudioEl.paused) {
        void ambientAudioEl.play().catch(() => undefined);
      }
    } else if (!ambientAudioEl.paused) {
      ambientAudioEl.pause();
    }
  }

  if (graph && graph.ctx.state === 'running') {
    const { ctx, waterBus, birdBus } = graph;
    const now = ctx.currentTime;

    if (wantWater || wantBirds) {
      startContinuousSources();
    }

    try {
      waterBus.gain.cancelScheduledValues(now);
      waterBus.gain.setValueAtTime(waterBus.gain.value, now);
      waterBus.gain.linearRampToValueAtTime(wantWater ? 0.95 : 0, now + 0.28);

      birdBus.gain.cancelScheduledValues(now);
      birdBus.gain.setValueAtTime(birdBus.gain.value, now);
      birdBus.gain.linearRampToValueAtTime(wantBirds ? 0.95 : 0, now + 0.25);
    } catch {
      // Ignore gain automation errors
    }

    if (wantBirds) {
      startBirdLoop(true);
    } else {
      stopBirdLoop();
    }

    if (wantWater) {
      startDropletLoop();
    } else {
      stopDropletLoop();
    }

    if (!soundOn || mode === 'off') {
      stopContinuousSources();
    }
  } else {
    stopBirdLoop();
    stopDropletLoop();
  }

  ambientCurrentlyPlaying = wantWater || wantBirds;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('Audio startup timeout'));
    }, timeoutMs);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

function detachFirstGestureUnlock(): void {
  if (typeof document === 'undefined' || !autoUnlockListenersAttached) return;
  autoUnlockListenersAttached = false;
  document.removeEventListener('pointerdown', handleFirstGestureUnlock, true);
  document.removeEventListener('touchstart', handleFirstGestureUnlock, true);
  document.removeEventListener('keydown', handleFirstGestureUnlock, true);
}

function handleFirstGestureUnlock(): void {
  detachFirstGestureUnlock();
  if (!isSoundEnabled() || getAmbientSoundMode() === 'off') return;
  if (currentEngineStatus === 'playing') return;
  void enableAndStartAudio(undefined, { playCueOnStart: false });
}

function attachFirstGestureUnlock(): void {
  if (typeof document === 'undefined' || autoUnlockListenersAttached) return;
  autoUnlockListenersAttached = true;
  document.addEventListener('pointerdown', handleFirstGestureUnlock, {
    capture: true,
    passive: true,
  });
  document.addEventListener('touchstart', handleFirstGestureUnlock, {
    capture: true,
    passive: true,
  });
  document.addEventListener('keydown', handleFirstGestureUnlock, {
    capture: true,
    passive: true,
  });
}

/**
 * Automatically starts ambient nature sound when the user enters the app.
 * If the mobile/desktop browser blocks autoplay before a user gesture, arms
 * capture listeners so the very first tap/key anywhere starts sound seamlessly
 * without displaying a blocking error prompt on load.
 */
export function initAutoAudioOnEntry(): void {
  if (typeof window === 'undefined') return;
  if (!isSoundEnabled() || getAmbientSoundMode() === 'off') return;
  if (currentEngineStatus === 'playing') return;

  attachFirstGestureUnlock();

  const nav = navigator as unknown as {
    userActivation?: { hasBeenActive?: boolean };
    getAutoplayPolicy?: (type: string) => string;
  };
  const alreadyActivated = Boolean(nav.userActivation?.hasBeenActive);
  const autoplayAllowed =
    typeof nav.getAutoplayPolicy === 'function' &&
    nav.getAutoplayPolicy('mediaelement') === 'allowed';

  if (alreadyActivated || autoplayAllowed) {
    void enableAndStartAudio(undefined, {
      silentAutoAttempt: true,
      playCueOnStart: false,
    });
  }
}

/**
 * Primary mobile-safe user-gesture entry point.
 * Executes synchronously on the tap stack (zero dynamic imports, zero delays),
 * unlocks iOS playback audio session via HTML5 <audio> + WebAudio AudioContext,
 * and verifies actual playback state before setting 'playing'.
 */
export async function enableAndStartAudio(
  requestedMode?: AmbientSoundMode,
  options?: { silentAutoAttempt?: boolean; playCueOnStart?: boolean }
): Promise<boolean> {
  if (typeof window === 'undefined') {
    return false;
  }
  const silentAutoAttempt = Boolean(options?.silentAutoAttempt);
  const playCueOnStart = options?.playCueOnStart ?? !silentAutoAttempt;

  if (requestedMode === 'off') {
    disableAudio();
    return false;
  }

  const targetMode: AmbientSoundMode =
    requestedMode ??
    (getAmbientSoundMode() === 'off' ? 'nature' : getAmbientSoundMode());

  inMemoryAmbientMode = targetMode;
  try {
    window.localStorage.setItem(AMBIENT_MODE_STORAGE_KEY, targetMode);
  } catch {
    // Ignore storage errors
  }

  if (startOperationLock) {
    return currentEngineStatus === 'playing';
  }

  startOperationLock = true;
  currentErrorMessage = null;
  if (!silentAutoAttempt) {
    currentEngineStatus = 'starting';
  }
  inMemorySoundEnabled = true;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors
  }
  if (!silentAutoAttempt) {
    notifyPreferenceListeners();
  }

  // 1) Synchronous gesture unlock BEFORE any await (critical for iOS Safari / Android Chrome)
  configureIosAudioSessionSync();
  const desiredKind: 'stream' | 'silent' =
    targetMode === 'birds' ? 'silent' : 'stream';
  const htmlAudio = ensureAmbientAudioElementSync(desiredKind);
  let htmlPlayPromise: Promise<void> | null = null;
  if (htmlAudio) {
    htmlAudio.volume = targetMode === 'birds' ? 0.01 : 0.36;
    try {
      htmlPlayPromise = htmlAudio.play();
    } catch {
      htmlPlayPromise = null;
    }
  }

  const userActivated =
    typeof navigator !== 'undefined' &&
    Boolean(
      (navigator as unknown as { userActivation?: { hasBeenActive?: boolean } })
        .userActivation?.hasBeenActive
    );

  const Ctor = getAudioContextConstructor();
  let ctxResumePromise: Promise<void> | null = null;

  if (Ctor && (!silentAutoAttempt || userActivated)) {
    if (!nativeAudioCtx || nativeAudioCtx.state === 'closed') {
      try {
        nativeAudioCtx = new Ctor({ latencyHint: 'interactive' });
      } catch {
        nativeAudioCtx = new Ctor();
      }

      nativeAudioCtx.addEventListener('statechange', () => {
        if (!nativeAudioCtx) return;
        const ctxState = nativeAudioCtx.state as string;
        if (
          currentEngineStatus === 'playing' &&
          (ctxState === 'suspended' || ctxState === 'interrupted')
        ) {
          stopContinuousSources();
          currentEngineStatus = 'error';
          currentErrorMessage =
            'Âm thanh bị trình duyệt tạm dừng. Chạm "Thử lại" để phát tiếp.';
          ambientCurrentlyPlaying = false;
          notifyPreferenceListeners();
        }
      });
    }

    ensureNativeGraphSync(nativeAudioCtx);
    if (nativeAudioCtx.state !== 'running') {
      try {
        ctxResumePromise = nativeAudioCtx.resume();
      } catch {
        ctxResumePromise = null;
      }
    }
  }

  wireVisibilityWatcher();

  try {
    if (ctxResumePromise) {
      await withTimeout(ctxResumePromise, silentAutoAttempt ? 450 : 1500).catch(
        () => undefined
      );
    }

    let htmlPlaying = false;
    if (htmlPlayPromise) {
      htmlPlaying = await withTimeout(
        htmlPlayPromise.then(() => true).catch(() => false),
        silentAutoAttempt ? 450 : 1200
      ).catch(() => Boolean(htmlAudio && !htmlAudio.paused));
    } else if (htmlAudio && !htmlAudio.paused) {
      htmlPlaying = true;
    }

    // If silent autoplay succeeded via HTMLAudioElement on a permissive browser, upgrade WebAudio now
    if (silentAutoAttempt && htmlPlaying && Ctor && !nativeAudioCtx) {
      try {
        nativeAudioCtx = new Ctor({ latencyHint: 'interactive' });
        ensureNativeGraphSync(nativeAudioCtx);
        if (nativeAudioCtx.state !== 'running') {
          await withTimeout(nativeAudioCtx.resume(), 400).catch(() => undefined);
        }
      } catch {
        // Keep playing via HTMLAudioElement
      }
    }

    const webAudioRunning = Boolean(
      nativeAudioCtx && nativeAudioCtx.state === 'running'
    );

    if (!webAudioRunning && !htmlPlaying) {
      if (silentAutoAttempt) {
        currentEngineStatus = 'off';
        currentErrorMessage = null;
        ambientCurrentlyPlaying = false;
        attachFirstGestureUnlock();
        notifyPreferenceListeners();
        return false;
      }
      currentEngineStatus = 'error';
      currentErrorMessage =
        'Trình duyệt trên máy đang chặn âm thanh tự động. Hãy tăng âm lượng Media và chạm "Thử lại".';
      ambientCurrentlyPlaying = false;
      notifyPreferenceListeners();
      return false;
    }

    detachFirstGestureUnlock();
    currentEngineStatus = 'playing';
    currentErrorMessage = null;
    syncAmbientLayers();
    notifyPreferenceListeners();

    // Audible confirmation cue immediately upon enabling (or flush queued SFX)
    if (pendingStartupSfx.length > 0) {
      const queued = pendingStartupSfx.splice(0, pendingStartupSfx.length);
      queued.forEach((fn) => {
        try {
          fn();
        } catch {
          // Ignore queued cue errors
        }
      });
    } else if (playCueOnStart) {
      if (graph && webAudioRunning) {
        const now = graph.ctx.currentTime + 0.01;
        scheduleToneBurst(graph, {
          startFreq: 1318.51,
          startTime: now,
          duration: 0.24,
          peakGain: 0.32,
        });
        scheduleToneBurst(graph, {
          startFreq: 1975.53,
          startTime: now + 0.06,
          duration: 0.34,
          peakGain: 0.26,
        });
      } else {
        playHtmlSfxUri(getTinhWavDataUri(), 0.55);
      }
    }

    return true;
  } catch {
    pendingStartupSfx = [];
    if (silentAutoAttempt) {
      currentEngineStatus = 'off';
      currentErrorMessage = null;
      ambientCurrentlyPlaying = false;
      attachFirstGestureUnlock();
      notifyPreferenceListeners();
      return false;
    }
    currentEngineStatus = 'error';
    currentErrorMessage =
      'Không thể khởi động âm thanh trên thiết bị lúc này. Chạm "Thử lại" để cấp quyền phát.';
    ambientCurrentlyPlaying = false;
    notifyPreferenceListeners();
    return false;
  } finally {
    startOperationLock = false;
  }
}

export function disableAudio(): void {
  detachFirstGestureUnlock();
  pendingStartupSfx = [];
  inMemorySoundEnabled = false;
  currentErrorMessage = null;
  currentEngineStatus = 'off';
  ambientCurrentlyPlaying = false;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, '0');
    } catch {
      // Ignore storage errors
    }
    syncAmbientLayers();
    stopContinuousSources();
    if (ambientAudioEl && !ambientAudioEl.paused) {
      ambientAudioEl.pause();
    }
    if (sfxAudioEl && !sfxAudioEl.paused) {
      sfxAudioEl.pause();
    }
    if (nativeAudioCtx && nativeAudioCtx.state === 'running') {
      void nativeAudioCtx.suspend().catch(() => undefined);
    }
  }
  notifyPreferenceListeners();
}

export function setAmbientSoundMode(mode: AmbientSoundMode): AmbientSoundMode {
  inMemoryAmbientMode = mode;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(AMBIENT_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }

  if (mode === 'off') {
    disableAudio();
    return mode;
  }

  if (typeof window !== 'undefined') {
    if (
      currentEngineStatus === 'playing' &&
      nativeAudioCtx &&
      nativeAudioCtx.state === 'running'
    ) {
      syncAmbientLayers();
      if (graph) {
        if (mode === 'birds') {
          triggerQuangNinhBirdMotif(graph);
        } else {
          playWaterDrop();
        }
      }
      notifyPreferenceListeners();
    } else {
      void enableAndStartAudio(mode);
    }
  } else {
    inMemorySoundEnabled = true;
    notifyPreferenceListeners();
  }
  return mode;
}

export function unlockAndSyncAmbient(): void {
  if (typeof window === 'undefined') return;
  if (!isSoundEnabled() || getAmbientSoundMode() === 'off') return;
  if (currentEngineStatus === 'playing' && nativeAudioCtx?.state === 'running') {
    syncAmbientLayers();
    return;
  }
  void enableAndStartAudio();
}

function withSfxReady(
  callback: (active: NativeAudioGraph) => void,
  htmlFallbackUri?: string
): void {
  if (typeof window === 'undefined' || !isSoundEnabled()) {
    return;
  }

  if (currentEngineStatus === 'starting') {
    pendingStartupSfx.push(() => withSfxReady(callback, htmlFallbackUri));
    return;
  }

  if (
    currentEngineStatus === 'playing' &&
    graph &&
    nativeAudioCtx?.state === 'running'
  ) {
    try {
      callback(graph);
      return;
    } catch {
      // Fall back to HTML audio below
    }
  }

  if (currentEngineStatus === 'playing' && htmlFallbackUri) {
    playHtmlSfxUri(htmlFallbackUri, 0.55);
  }
}

export function playTestTinh(): void {
  if (typeof window === 'undefined') return;
  if (
    currentEngineStatus !== 'playing' ||
    (!nativeAudioCtx && !ambientAudioEl)
  ) {
    void enableAndStartAudio().then((ok) => {
      if (ok) {
        playSectionCompleteTinh();
      }
    });
    return;
  }
  // Trigger BOTH WebAudio chime + HTML5 WAV chime for maximum reliability on mobile phones
  if (graph && nativeAudioCtx?.state === 'running') {
    playSectionCompleteTinh();
  } else {
    playHtmlSfxUri(getTinhWavDataUri(), 0.65);
  }
}

// ---------------------------------------------------------------------------
// Public Sound Effects (SFX)
// ---------------------------------------------------------------------------

/** Cheerful crystal-clear 'tinh!' bell chime when completing each stage */
export function playSectionCompleteTinh(): void {
  withSfxReady((active) => {
    const now = active.ctx.currentTime + 0.01;
    scheduleToneBurst(active, {
      startFreq: 1318.51,
      startTime: now,
      duration: 0.36,
      peakGain: 0.38,
    });
    scheduleToneBurst(active, {
      type: 'triangle',
      startFreq: 2637.02,
      startTime: now,
      duration: 0.22,
      peakGain: 0.16,
    });
    scheduleToneBurst(active, {
      startFreq: 1975.53,
      startTime: now + 0.075,
      duration: 0.48,
      peakGain: 0.34,
    });
    scheduleToneBurst(active, {
      type: 'triangle',
      startFreq: 2637.02,
      startTime: now + 0.075,
      duration: 0.28,
      peakGain: 0.14,
    });
  }, getTinhWavDataUri());
}

/** Bright 'tinh!' chime cascading into a joyful celebration melody */
export function playFinalPartCompleteTinh(): void {
  withSfxReady((active) => {
    const now = active.ctx.currentTime + 0.01;
    scheduleToneBurst(active, {
      startFreq: 1318.51,
      startTime: now,
      duration: 0.36,
      peakGain: 0.38,
    });
    scheduleToneBurst(active, {
      startFreq: 1975.53,
      startTime: now + 0.075,
      duration: 0.45,
      peakGain: 0.34,
    });

    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      scheduleToneBurst(active, {
        type: 'triangle',
        startFreq: freq,
        startTime: now + 0.22 + idx * 0.065,
        duration: 0.28,
        peakGain: 0.24,
      });
    });
  }, getTinhWavDataUri());
}

/** Crystalline water-droplet plink for UI taps and navigation */
export function playWaterDrop(): void {
  withSfxReady((active) => {
    const now = active.ctx.currentTime + 0.005;
    scheduleToneBurst(active, {
      startFreq: 784,
      endFreq: 1318.5,
      startTime: now,
      duration: 0.095,
      peakGain: 0.28,
    });
  }, getDropWavDataUri());
}

/** Uplifting ocean chord when beginning the journey */
export function playJourneyStart(): void {
  withSfxReady((active) => {
    const now = active.ctx.currentTime + 0.01;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      scheduleToneBurst(active, {
        type: 'triangle',
        startFreq: freq,
        startTime: now + idx * 0.065,
        duration: 0.26,
        peakGain: 0.24,
      });
    });
    scheduleToneBurst(active, {
      startFreq: 1318.51,
      startTime: now + 0.26,
      duration: 0.42,
      peakGain: 0.26,
    });
  }, getTinhWavDataUri());
}

/** Gentle water-ripple whoosh when swiping through media slides */
export function playSlideSwipe(): void {
  withSfxReady((active) => {
    const { ctx, noiseBuffer, masterGain } = active;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.8, now);
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1500, now + 0.16);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(now);
    src.stop(now + 0.21);

    scheduleToneBurst(active, {
      startFreq: 587.33,
      startTime: now,
      duration: 0.11,
      peakGain: 0.16,
    });
  }, getDropWavDataUri());
}

/** Crisp bubble tap when choosing a quiz answer option */
export function playQuizSelect(): void {
  withSfxReady((active) => {
    scheduleToneBurst(active, {
      startFreq: 660,
      endFreq: 790,
      startTime: active.ctx.currentTime + 0.004,
      duration: 0.075,
      peakGain: 0.26,
    });
  }, getDropWavDataUri());
}

/** Bright sparkling chime for a correct quiz answer */
export function playQuizCorrect(): void {
  withSfxReady((active) => {
    const now = active.ctx.currentTime + 0.005;
    [587.33, 739.99, 880, 1174.66].forEach((freq, idx) => {
      scheduleToneBurst(active, {
        startFreq: freq,
        startTime: now + idx * 0.052,
        duration: 0.26,
        peakGain: 0.28,
      });
    });
  }, getTinhWavDataUri());
}

/** Gentle low double-tap for an incorrect quiz answer */
export function playQuizWrong(): void {
  withSfxReady((active) => {
    const now = active.ctx.currentTime + 0.005;
    scheduleToneBurst(active, {
      type: 'triangle',
      startFreq: 329.63,
      startTime: now,
      duration: 0.12,
      peakGain: 0.26,
    });
    scheduleToneBurst(active, {
      type: 'triangle',
      startFreq: 261.63,
      startTime: now + 0.11,
      duration: 0.22,
      peakGain: 0.24,
    });
  }, getDropWavDataUri());
}

export function playModalPop(): void {
  playSectionCompleteTinh();
}

export function playCelebrationFanfare(): void {
  playFinalPartCompleteTinh();
}
