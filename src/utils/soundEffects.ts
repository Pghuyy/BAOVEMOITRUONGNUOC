import type * as ToneType from 'tone';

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

let inMemorySoundEnabled = false;
let inMemoryAmbientMode: AmbientSoundMode = 'nature';
let currentEngineStatus: AudioEngineStatus = 'off';
let currentErrorMessage: string | null = null;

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
// Mobile-First Synchronous WebAudio + Tone.js Synthesis Engine
// ---------------------------------------------------------------------------

interface ToneAudioGraph {
  Tone: typeof ToneType;
  masterLimiter: ToneType.Limiter;
  masterReverb: ToneType.Reverb;
  waterBus: ToneType.Gain;
  birdBus: ToneType.Gain;
  streamNoiseDeep: ToneType.Noise;
  streamNoiseSparkle: ToneType.Noise;
  lfoDeep: ToneType.LFO;
  lfoSparkle: ToneType.LFO;
  breezeNoise: ToneType.Noise;
  chimeSynth: ToneType.PolySynth;
  overtoneSynth: ToneType.PolySynth;
  sfxSynth: ToneType.PolySynth;
  birdSynth: ToneType.Synth;
  swipeNoise: ToneType.Noise;
  swipeFilter: ToneType.Filter;
  swipeGain: ToneType.Gain;
  continuousStarted: boolean;
}

type WebAudioContextConstructor = new (options?: AudioContextOptions) => AudioContext;

let toneModuleCache: typeof ToneType | null = null;
let toneModulePromise: Promise<typeof ToneType> | null = null;
let nativeAudioCtx: AudioContext | null = null;
let graph: ToneAudioGraph | null = null;
let graphInitPromise: Promise<ToneAudioGraph | null> | null = null;
let startOperationLock = false;
let birdTimerId: number | null = null;
let visibilityWired = false;
let ambientCurrentlyPlaying = false;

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
 * Kept as a safe no-op for backwards compatibility: Tone.js evaluates getContext()
 * at module import time, so we intentionally defer loading Tone until user tap.
 */
export function prewarmAudioEngine(): void {
  // Intentionally deferred until first user gesture inside enableAndStartAudio()
}

async function loadToneModule(): Promise<typeof ToneType> {
  if (toneModuleCache) return toneModuleCache;
  if (!toneModulePromise) {
    toneModulePromise = import('tone').then((mod) => {
      toneModuleCache = mod;
      return mod;
    });
  }
  return toneModulePromise;
}

/**
 * MUST be invoked synchronously inside a click/touchend event call stack
 * before any `await`, so iOS Safari / Chrome iOS / Android Chrome preserve
 * the user-activation gesture token.
 */
function unlockNativeAudioContextSync(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;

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

  const ctx = nativeAudioCtx;
  if (ctx.state !== 'running') {
    try {
      void ctx.resume().then(() => {
        if (ctx.state === 'running') {
          try {
            const buffer = ctx.createBuffer(1, 1, 22050);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            source.start(0);
          } catch {
            // Non-fatal fallback
          }
        }
      });
    } catch {
      // Handled when checking state later
    }
  }

  return ctx;
}

function wireVisibilityWatcher(): void {
  if (typeof document === 'undefined' || visibilityWired) return;
  visibilityWired = true;
  document.addEventListener('visibilitychange', () => {
    if (
      document.visibilityState === 'visible' &&
      nativeAudioCtx &&
      isSoundEnabled() &&
      getAmbientSoundMode() !== 'off' &&
      currentEngineStatus === 'playing' &&
      nativeAudioCtx.state !== 'running'
    ) {
      void nativeAudioCtx.resume().catch(() => {
        currentEngineStatus = 'error';
        currentErrorMessage = 'Trình duyệt tạm khóa âm thanh nền. Nhấn "Thử lại".';
        ambientCurrentlyPlaying = false;
        notifyPreferenceListeners();
      });
    }
  });
}

function startContinuousSources(): void {
  if (
    !graph ||
    graph.continuousStarted ||
    !nativeAudioCtx ||
    nativeAudioCtx.state !== 'running'
  ) {
    return;
  }
  try {
    graph.streamNoiseDeep.start();
    graph.streamNoiseSparkle.start();
    graph.lfoDeep.start();
    graph.lfoSparkle.start();
    graph.breezeNoise.start();
    graph.swipeNoise.start();
    graph.continuousStarted = true;
  } catch {
    // Safe guard for nodes already started
  }
}

function stopContinuousSources(): void {
  stopBirdLoop();
  if (!graph || !graph.continuousStarted) return;
  try {
    graph.streamNoiseDeep.stop();
    graph.streamNoiseSparkle.stop();
    graph.lfoDeep.stop();
    graph.lfoSparkle.stop();
    graph.breezeNoise.stop();
    graph.swipeNoise.stop();
    graph.continuousStarted = false;
  } catch {
    // Safe guard for nodes already stopped
  }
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

let toneContextBound = false;

async function ensureToneGraph(ctx: AudioContext): Promise<ToneAudioGraph | null> {
  if (typeof window === 'undefined') return null;

  if (graph) {
    if (ctx.state !== 'running') {
      await withTimeout(ctx.resume(), 1800);
    }
    return graph;
  }

  if (graphInitPromise) {
    return graphInitPromise;
  }

  graphInitPromise = (async () => {
    try {
      const Tone = await loadToneModule();

      if (ctx.state !== 'running') {
        await withTimeout(ctx.resume(), 1800);
      }

      // Bind Tone directly onto the already-running native AudioContext
      if (!toneContextBound) {
        Tone.setContext(ctx, true);
        toneContextBound = true;
      }

      if (ctx.state !== 'running') {
        await withTimeout(Tone.start(), 1800);
      }

      // Gentle output limiter prevents mobile speaker distortion
      const masterLimiter = new Tone.Limiter(-3).toDestination();

      const masterReverb = new Tone.Reverb({
        decay: 1.9,
        preDelay: 0.015,
        wet: 0.28,
      }).connect(masterLimiter);
      await withTimeout(masterReverb.ready, 2000).catch(() => undefined);

      // 1) Audible flowing Quảng Ninh stream tuned for both headphones and phone speakers (480Hz - 2200Hz)
      const waterBus = new Tone.Gain(0);
      waterBus.connect(masterLimiter);
      waterBus.connect(masterReverb);

      const streamNoiseDeep = new Tone.Noise('pink');
      const streamFilterDeep = new Tone.Filter({
        type: 'bandpass',
        frequency: 540,
        Q: 1.05,
      });
      const streamGainDeep = new Tone.Gain(0.14);
      const lfoDeep = new Tone.LFO({ frequency: 0.14, min: 410, max: 760 });
      lfoDeep.connect(streamFilterDeep.frequency);
      streamNoiseDeep.chain(streamFilterDeep, streamGainDeep, waterBus);

      const streamNoiseSparkle = new Tone.Noise('pink');
      const streamFilterSparkle = new Tone.Filter({
        type: 'bandpass',
        frequency: 1650,
        Q: 1.6,
      });
      const streamGainSparkle = new Tone.Gain(0.065);
      const lfoSparkle = new Tone.LFO({ frequency: 0.23, min: 1180, max: 2350 });
      lfoSparkle.connect(streamFilterSparkle.frequency);
      streamNoiseSparkle.chain(streamFilterSparkle, streamGainSparkle, waterBus);

      // 2) Quảng Ninh coastal/woodland birdsong + airy breeze bed
      const birdBus = new Tone.Gain(0);
      birdBus.connect(masterLimiter);
      birdBus.connect(masterReverb);

      const breezeNoise = new Tone.Noise('brown');
      const breezeFilter = new Tone.Filter({
        type: 'bandpass',
        frequency: 480,
        Q: 0.85,
      });
      const breezeGain = new Tone.Gain(0.045);
      breezeNoise.chain(breezeFilter, breezeGain, birdBus);

      const birdSynth = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: {
          attack: 0.012,
          decay: 0.12,
          sustain: 0.28,
          release: 0.22,
        },
        volume: -11,
      }).connect(birdBus);

      // 3) Crystal-clear 'tinh!' bell chime routed both dry + reverb so it always cuts through cleanly
      const chimeSynth = new Tone.PolySynth({
        maxPolyphony: 32,
        voice: Tone.Synth,
        options: {
          oscillator: { type: 'sine' },
          envelope: {
            attack: 0.004,
            decay: 0.35,
            sustain: 0.02,
            release: 0.55,
          },
          volume: -6,
        },
      });
      chimeSynth.connect(masterLimiter);
      chimeSynth.connect(masterReverb);

      const overtoneSynth = new Tone.PolySynth({
        maxPolyphony: 24,
        voice: Tone.Synth,
        options: {
          oscillator: { type: 'triangle' },
          envelope: {
            attack: 0.004,
            decay: 0.2,
            sustain: 0,
            release: 0.38,
          },
          volume: -13,
        },
      });
      overtoneSynth.connect(masterLimiter);
      overtoneSynth.connect(masterReverb);

      // 4) Crisp UI & quiz feedback synth + water-swipe filtered noise
      const sfxSynth = new Tone.PolySynth({
        maxPolyphony: 32,
        voice: Tone.Synth,
        options: {
          oscillator: { type: 'triangle' },
          envelope: {
            attack: 0.008,
            decay: 0.16,
            sustain: 0.04,
            release: 0.28,
          },
          volume: -8,
        },
      });
      sfxSynth.connect(masterLimiter);
      sfxSynth.connect(masterReverb);

      const swipeGain = new Tone.Gain(0).connect(masterLimiter);
      const swipeFilter = new Tone.Filter({
        type: 'bandpass',
        frequency: 680,
        Q: 2.0,
      });
      const swipeNoise = new Tone.Noise('pink');
      swipeNoise.chain(swipeFilter, swipeGain);

      graph = {
        Tone,
        masterLimiter,
        masterReverb,
        waterBus,
        birdBus,
        streamNoiseDeep,
        streamNoiseSparkle,
        lfoDeep,
        lfoSparkle,
        breezeNoise,
        chimeSynth,
        overtoneSynth,
        sfxSynth,
        birdSynth,
        swipeNoise,
        swipeFilter,
        swipeGain,
        continuousStarted: false,
      };

      return graph;
    } catch {
      graphInitPromise = null;
      return null;
    }
  })();

  return graphInitPromise;
}

function triggerQuangNinhBirdMotif(activeGraph: ToneAudioGraph): void {
  const { Tone, birdSynth } = activeGraph;
  const now = Tone.now() + 0.02;
  const motifIndex = Math.floor(Math.random() * 5);

  try {
    if (motifIndex === 0) {
      birdSynth.triggerAttackRelease(2080, 0.11, now, 0.65);
      birdSynth.frequency.setValueAtTime(2080, now);
      birdSynth.frequency.exponentialRampToValueAtTime(2720, now + 0.09);

      birdSynth.triggerAttackRelease(2320, 0.12, now + 0.16, 0.68);
      birdSynth.frequency.setValueAtTime(2320, now + 0.16);
      birdSynth.frequency.exponentialRampToValueAtTime(3080, now + 0.25);

      birdSynth.triggerAttackRelease(2820, 0.18, now + 0.34, 0.58);
      birdSynth.frequency.setValueAtTime(2820, now + 0.34);
      birdSynth.frequency.exponentialRampToValueAtTime(3460, now + 0.48);
    } else if (motifIndex === 1) {
      birdSynth.triggerAttackRelease(3180, 0.16, now, 0.58);
      birdSynth.frequency.setValueAtTime(3180, now);
      birdSynth.frequency.exponentialRampToValueAtTime(2280, now + 0.14);

      birdSynth.triggerAttackRelease(2520, 0.12, now + 0.24, 0.64);
      birdSynth.frequency.setValueAtTime(2520, now + 0.24);
      birdSynth.frequency.exponentialRampToValueAtTime(3280, now + 0.34);
    } else if (motifIndex === 2) {
      birdSynth.triggerAttackRelease(1780, 0.18, now, 0.52);
      birdSynth.frequency.setValueAtTime(1780, now);
      birdSynth.frequency.exponentialRampToValueAtTime(2260, now + 0.15);

      birdSynth.triggerAttackRelease(2140, 0.2, now + 0.32, 0.48);
      birdSynth.frequency.setValueAtTime(2140, now + 0.32);
      birdSynth.frequency.exponentialRampToValueAtTime(1680, now + 0.49);
    } else if (motifIndex === 3) {
      birdSynth.triggerAttackRelease(3050, 0.08, now, 0.55);
      birdSynth.frequency.setValueAtTime(3050, now);
      birdSynth.frequency.exponentialRampToValueAtTime(3680, now + 0.07);

      birdSynth.triggerAttackRelease(3200, 0.09, now + 0.14, 0.6);
      birdSynth.frequency.setValueAtTime(3200, now + 0.14);
      birdSynth.frequency.exponentialRampToValueAtTime(3820, now + 0.22);
    } else {
      [0, 0.1, 0.2, 0.31].forEach((offset, idx) => {
        const startF = idx % 2 === 0 ? 2480 : 2920;
        const endF = idx % 2 === 0 ? 2980 : 2540;
        birdSynth.triggerAttackRelease(startF, 0.075, now + offset, 0.52);
        birdSynth.frequency.setValueAtTime(startF, now + offset);
        birdSynth.frequency.exponentialRampToValueAtTime(endF, now + offset + 0.065);
      });
    }
  } catch {
    // Ignore synth timing overlaps
  }
}

function stopBirdLoop(): void {
  if (typeof window !== 'undefined' && birdTimerId !== null) {
    window.clearTimeout(birdTimerId);
    birdTimerId = null;
  }
}

function startBirdLoop(): void {
  if (typeof window === 'undefined' || birdTimerId !== null) return;

  const scheduleNext = (initialDelayMs?: number) => {
    const delayMs =
      initialDelayMs ?? Math.round(2200 + Math.random() * 3000);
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

  scheduleNext(450);
}

function syncAmbientLayers(): void {
  if (!graph) return;
  const soundOn = isSoundEnabled() && currentEngineStatus === 'playing';
  const mode = getAmbientSoundMode();

  const wantWater = soundOn && (mode === 'nature' || mode === 'water');
  const wantBirds = soundOn && (mode === 'nature' || mode === 'birds');

  if (wantWater || wantBirds) {
    startContinuousSources();
  }

  const now = graph.Tone.now();
  try {
    graph.waterBus.gain.cancelScheduledValues(now);
    graph.waterBus.gain.rampTo(wantWater ? 0.92 : 0, wantWater ? 0.55 : 0.25);

    graph.birdBus.gain.cancelScheduledValues(now);
    graph.birdBus.gain.rampTo(wantBirds ? 0.95 : 0, wantBirds ? 0.45 : 0.25);
  } catch {
    // Ignore ramp errors
  }

  if (wantBirds) {
    startBirdLoop();
  } else {
    stopBirdLoop();
  }

  if (!soundOn || mode === 'off') {
    stopContinuousSources();
  }

  ambientCurrentlyPlaying = wantWater || wantBirds;
}

/**
 * Primary mobile-safe user-gesture entry point.
 * Synchronously resumes AudioContext on the tap stack, builds Tone graph,
 * verifies AudioContext.state === 'running', and never fakes "playing" if blocked.
 */
export async function enableAndStartAudio(
  requestedMode?: AmbientSoundMode
): Promise<boolean> {
  if (typeof window === 'undefined') {
    return false;
  }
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
  currentEngineStatus = 'starting';
  inMemorySoundEnabled = true;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors
  }
  notifyPreferenceListeners();

  // Synchronous gesture unlock MUST happen before any await
  const ctx = unlockNativeAudioContextSync();
  if (!ctx) {
    currentEngineStatus = 'error';
    currentErrorMessage = 'Thiết bị này không hỗ trợ Web Audio API.';
    startOperationLock = false;
    notifyPreferenceListeners();
    return false;
  }

  wireVisibilityWatcher();

  try {
    const activeGraph = await ensureToneGraph(ctx);
    if (!activeGraph) {
      throw new Error('Graph initialization failed');
    }

    if (ctx.state !== 'running') {
      await withTimeout(ctx.resume(), 1600);
    }

    if (ctx.state !== 'running') {
      currentEngineStatus = 'error';
      currentErrorMessage =
        'Trình duyệt đang chặn tự động phát âm thanh (hoặc máy đang ở chế độ im lặng). Hãy chạm "Thử lại".';
      ambientCurrentlyPlaying = false;
      notifyPreferenceListeners();
      return false;
    }

    currentEngineStatus = 'playing';
    currentErrorMessage = null;
    syncAmbientLayers();
    notifyPreferenceListeners();

    // Subtle confirmation chime when newly turning audio on
    try {
      const now = activeGraph.Tone.now() + 0.02;
      activeGraph.chimeSynth.triggerAttackRelease('C6', '16n', now, 0.35);
    } catch {
      // Non-fatal
    }

    return true;
  } catch {
    currentEngineStatus = 'error';
    currentErrorMessage =
      'Không thể khởi động âm thanh trên thiết bị lúc này. Nhấn "Thử lại" để cấp quyền phát.';
    ambientCurrentlyPlaying = false;
    notifyPreferenceListeners();
    return false;
  } finally {
    startOperationLock = false;
  }
}

export function disableAudio(): void {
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
    void enableAndStartAudio(mode);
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

function withSfxReady(callback: (active: ToneAudioGraph) => void): void {
  if (
    typeof window === 'undefined' ||
    !isSoundEnabled() ||
    currentEngineStatus !== 'playing' ||
    !graph ||
    nativeAudioCtx?.state !== 'running'
  ) {
    return;
  }
  try {
    callback(graph);
  } catch {
    // Ignore transient audio playback errors
  }
}

export function playTestTinh(): void {
  if (typeof window === 'undefined') return;
  if (currentEngineStatus !== 'playing' || !nativeAudioCtx || nativeAudioCtx.state !== 'running') {
    void enableAndStartAudio().then((ok) => {
      if (ok) {
        playSectionCompleteTinh();
      }
    });
    return;
  }
  playSectionCompleteTinh();
}

// ---------------------------------------------------------------------------
// Public Sound Effects (SFX)
// ---------------------------------------------------------------------------

/** Cheerful crystal-clear 'tinh!' bell chime when completing each stage */
export function playSectionCompleteTinh(): void {
  withSfxReady(({ Tone, chimeSynth, overtoneSynth }) => {
    const now = Tone.now() + 0.01;
    chimeSynth.triggerAttackRelease('E6', '8n', now, 0.85);
    overtoneSynth.triggerAttackRelease('E7', '16n', now, 0.45);
    chimeSynth.triggerAttackRelease('B6', '4n', now + 0.075, 0.72);
    overtoneSynth.triggerAttackRelease('E7', '8n', now + 0.075, 0.35);
  });
}

/** Bright 'tinh!' chime cascading into a joyful celebration melody */
export function playFinalPartCompleteTinh(): void {
  withSfxReady(({ Tone, chimeSynth, overtoneSynth, sfxSynth }) => {
    const now = Tone.now() + 0.01;
    chimeSynth.triggerAttackRelease('E6', '8n', now, 0.9);
    overtoneSynth.triggerAttackRelease('E7', '16n', now, 0.5);
    chimeSynth.triggerAttackRelease('B6', '4n', now + 0.075, 0.8);

    const notes = ['C5', 'E5', 'G5', 'B5', 'C6', 'E6'];
    notes.forEach((note, idx) => {
      sfxSynth.triggerAttackRelease(note, '8n', now + 0.24 + idx * 0.065, 0.68);
    });
  });
}

/** Crystalline water-droplet plink for UI taps and navigation */
export function playWaterDrop(): void {
  withSfxReady(({ Tone, chimeSynth }) => {
    const now = Tone.now() + 0.005;
    chimeSynth.triggerAttackRelease(784, 0.07, now, 0.45);
    chimeSynth.triggerAttackRelease(1318.5, 0.1, now + 0.032, 0.38);
  });
}

/** Uplifting ocean chord when beginning the journey */
export function playJourneyStart(): void {
  withSfxReady(({ Tone, sfxSynth, chimeSynth }) => {
    const now = Tone.now() + 0.01;
    ['C5', 'E5', 'G5', 'C6'].forEach((note, idx) => {
      sfxSynth.triggerAttackRelease(note, '8n', now + idx * 0.065, 0.65);
    });
    chimeSynth.triggerAttackRelease('E6', '4n', now + 0.26, 0.5);
  });
}

/** Gentle water-ripple whoosh when swiping through media slides */
export function playSlideSwipe(): void {
  withSfxReady(({ Tone, swipeFilter, swipeGain, chimeSynth }) => {
    const now = Tone.now();
    swipeFilter.frequency.setValueAtTime(520, now);
    swipeFilter.frequency.exponentialRampToValueAtTime(1450, now + 0.16);
    swipeGain.gain.setValueAtTime(0.001, now);
    swipeGain.gain.linearRampToValueAtTime(0.055, now + 0.035);
    swipeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    chimeSynth.triggerAttackRelease(587.33, 0.09, now, 0.28);
  });
}

/** Crisp bubble tap when choosing a quiz answer option */
export function playQuizSelect(): void {
  withSfxReady(({ Tone, chimeSynth }) => {
    const now = Tone.now();
    chimeSynth.triggerAttackRelease(660, 0.065, now, 0.38);
  });
}

/** Bright sparkling chime for a correct quiz answer */
export function playQuizCorrect(): void {
  withSfxReady(({ Tone, chimeSynth }) => {
    const now = Tone.now() + 0.005;
    ['D5', 'F#5', 'A5', 'D6'].forEach((note, idx) => {
      chimeSynth.triggerAttackRelease(note, '8n', now + idx * 0.052, 0.62);
    });
  });
}

/** Gentle low double-tap for an incorrect quiz answer */
export function playQuizWrong(): void {
  withSfxReady(({ Tone, sfxSynth }) => {
    const now = Tone.now() + 0.005;
    sfxSynth.triggerAttackRelease('E4', '16n', now, 0.5);
    sfxSynth.triggerAttackRelease('C4', '8n', now + 0.11, 0.45);
  });
}

export function playModalPop(): void {
  playSectionCompleteTinh();
}

export function playCelebrationFanfare(): void {
  playFinalPartCompleteTinh();
}
