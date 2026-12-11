import { VoiceSettings } from "../types/interview";
import { formatTextForSpeech } from "./pronunciation";

export type TtsEngineUsed = "google-indian" | "browser-indian" | "elevenlabs";

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onEngineUsed?: (engine: TtsEngineUsed, notice?: string) => void;
}

let activeAudio: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let activeSpeakSessionId = 0;
let activeOnEndCb: (() => void) | null = null;
let activeSentenceSafetyTimer: number | null = null;
let activeSpeechResumeInterval: number | null = null;

function clearSentenceSafetyTimer(): void {
  if (activeSentenceSafetyTimer !== null && typeof window !== "undefined") {
    window.clearTimeout(activeSentenceSafetyTimer);
    activeSentenceSafetyTimer = null;
  }
}

function clearSpeechResumeInterval(): void {
  if (activeSpeechResumeInterval !== null && typeof window !== "undefined") {
    window.clearInterval(activeSpeechResumeInterval);
    activeSpeechResumeInterval = null;
  }
}

function finishActiveCallback(sessionId: number): void {
  if (sessionId !== activeSpeakSessionId) return;
  clearSentenceSafetyTimer();
  clearSpeechResumeInterval();
  if (activeOnEndCb) {
    const cb = activeOnEndCb;
    activeOnEndCb = null;
    cb();
  }
}

// Cached Cloud TTS capability + background pre-fetched MP3 cache
let cloudTtsAvailableCache: boolean | null = null;
let cloudTtsCheckPromise: Promise<boolean> | null = null;
const prefetchedAudioCache = new Map<string, Blob>();
const inflightPrefetchMap = new Map<string, Promise<Blob | null>>();

const FEMALE_VOICE_HINTS = [
  "heera",
  "swara",
  "neerja",
  "lekha",
  "veena",
  "kavya",
  "aditi",
  "raveena",
  "kalpana",
  "asha",
  "priya",
  "female",
  "samantha",
  "karen",
  "victoria",
  "hazel",
  "susan",
  "libby",
  "sonia",
  "serena",
];

const MALE_VOICE_HINTS = [
  "ravi",
  "prabhat",
  "hemant",
  "ankit",
  "arjun",
  "kiran",
  "rishi",
  "male",
  "george",
  "ryan",
  "daniel",
  "oliver",
  "arthur",
  "james",
  "david",
  "mark",
];

function includesHint(name: string, hints: string[]): boolean {
  const lower = name.toLowerCase();
  return hints.some((hint) => lower.includes(hint));
}

/**
 * Splits sanitized speech text into individual sentences on ". ", "? ", or "! "
 * while keeping ending punctuation intact so each sentence speaks naturally in sequence.
 */
export function splitIntoSpeechSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];

  const chunks: string[] = [];
  let start = 0;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    const next = normalized[i + 1];
    if ((ch === "." || ch === "?" || ch === "!") && (!next || /\s/.test(next))) {
      const sentence = normalized.slice(start, i + 1).trim();
      if (sentence) chunks.push(sentence);
      start = i + 1;
    }
  }

  const tail = normalized.slice(start).trim();
  if (tail) chunks.push(tail);

  return chunks.length > 0 ? chunks : [normalized];
}

function getLoadedVoicesFast(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }

    const immediate = window.speechSynthesis.getVoices();
    if (immediate.length > 0) {
      resolve(immediate);
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener("voiceschanged", onVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };

    const onVoicesChanged = () => finish();
    window.speechSynthesis.addEventListener("voiceschanged", onVoicesChanged);
    setTimeout(finish, 150);
  });
}

export function pickIndianOrGbMaleVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | undefined {
  if (voices.length === 0) return undefined;

  const isIndiaLang = (v: SpeechSynthesisVoice) =>
    v.lang.toLowerCase().replace("_", "-") === "en-in";
  const isGbLang = (v: SpeechSynthesisVoice) =>
    v.lang.toLowerCase().replace("_", "-").startsWith("en-gb");
  const isEnglish = (v: SpeechSynthesisVoice) =>
    v.lang.toLowerCase().startsWith("en");

  return (
    voices.find(
      (v) =>
        isIndiaLang(v) &&
        includesHint(v.name, MALE_VOICE_HINTS) &&
        !includesHint(v.name, FEMALE_VOICE_HINTS)
    ) ||
    voices.find(
      (v) => isIndiaLang(v) && !includesHint(v.name, FEMALE_VOICE_HINTS)
    ) ||
    voices.find((v) => isIndiaLang(v)) ||
    voices.find(
      (v) =>
        isGbLang(v) &&
        includesHint(v.name, MALE_VOICE_HINTS) &&
        !includesHint(v.name, FEMALE_VOICE_HINTS)
    ) ||
    voices.find(
      (v) =>
        isEnglish(v) &&
        includesHint(v.name, MALE_VOICE_HINTS) &&
        !includesHint(v.name, FEMALE_VOICE_HINTS)
    ) ||
    voices.find(
      (v) => isEnglish(v) && !v.name.toLowerCase().includes("compact")
    ) ||
    voices.find((v) => isEnglish(v))
  );
}

export function stopTrainerVoice(): void {
  activeSpeakSessionId += 1;
  clearSentenceSafetyTimer();
  clearSpeechResumeInterval();

  if (activeAudio) {
    activeAudio.onplay = null;
    activeAudio.onpause = null;
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.src = "";
    activeAudio = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  if (activeOnEndCb) {
    const cb = activeOnEndCb;
    activeOnEndCb = null;
    cb();
  }
}

export async function checkCloudTtsAvailability(): Promise<boolean> {
  if (cloudTtsAvailableCache !== null) return cloudTtsAvailableCache;
  if (cloudTtsCheckPromise) return cloudTtsCheckPromise;

  cloudTtsCheckPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 500);
      const res = await fetch("/api/tts/status", { signal: controller.signal });
      clearTimeout(timeout);
      if (res.ok) {
        const data = (await res.json()) as { cloudTtsAvailable?: boolean };
        cloudTtsAvailableCache = Boolean(data.cloudTtsAvailable);
        return cloudTtsAvailableCache;
      }
    } catch {
      // Fall through cleanly
    }
    cloudTtsAvailableCache = false;
    return false;
  })();

  return cloudTtsCheckPromise;
}

function makeCacheKey(sentence: string, settings: VoiceSettings): string {
  return `${settings.googleVoiceName}|${settings.speechRate}|${settings.speechPitch}|${sentence}`;
}

async function fetchCloudTtsBlob(
  sentence: string,
  settings: VoiceSettings
): Promise<Blob | null> {
  const key = makeCacheKey(sentence, settings);
  const cached = prefetchedAudioCache.get(key);
  if (cached) return cached;

  const inflight = inflightPrefetchMap.get(key);
  if (inflight) return inflight;

  const task = (async (): Promise<Blob | null> => {
    try {
      const response = await fetch("/api/tts/indian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sentence,
          voiceName: settings.googleVoiceName || "en-IN-Neural2-B",
          speakingRate: settings.speechRate ?? 0.98,
          pitch: settings.speechPitch ?? 0.95,
        }),
      });
      const contentType = (response.headers.get("content-type") || "").toLowerCase();
      if (response.ok && contentType.includes("audio/")) {
        const blob = await response.blob();
        if (prefetchedAudioCache.size >= 30) {
          const oldestKey = prefetchedAudioCache.keys().next().value;
          if (oldestKey) prefetchedAudioCache.delete(oldestKey);
        }
        prefetchedAudioCache.set(key, blob);
        return blob;
      }
    } catch {
      // Ignore prefetch errors cleanly
    } finally {
      inflightPrefetchMap.delete(key);
    }
    return null;
  })();

  inflightPrefetchMap.set(key, task);
  return task;
}

async function fetchElevenLabsBlob(
  sentence: string,
  settings: VoiceSettings
): Promise<Blob | null> {
  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: sentence,
        apiKey: settings.elevenLabsApiKey.trim(),
        voiceId: settings.elevenLabsVoiceId.trim(),
      }),
    });
    if (response.ok && response.headers.get("content-type")?.includes("audio/mpeg")) {
      return await response.blob();
    }
  } catch {
    // Fall through cleanly
  }
  return null;
}

/**
 * Pre-fetches the next question's sentence chunks in the background while
 * the candidate answers the current question (only if GOOGLE_CLOUD_TTS_API_KEY is active).
 */
export async function prefetchTrainerAudio(
  rawText: string,
  settings: VoiceSettings
): Promise<void> {
  if (settings.voiceEngine === "elevenlabs") return;
  const available = await checkCloudTtsAvailability();
  if (!available) return;

  const phoneticText = formatTextForSpeech(rawText);
  if (!phoneticText) return;
  const sentences = splitIntoSpeechSentences(phoneticText);
  for (const sentence of sentences) {
    await fetchCloudTtsBlob(sentence, settings);
  }
}

function speakSingleBrowserSentence(
  sentence: string,
  preferredVoice: SpeechSynthesisVoice | undefined,
  rate: number,
  pitch: number,
  sessionId: number
): Promise<void> {
  return new Promise((resolve) => {
    if (
      sessionId !== activeSpeakSessionId ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      resolve();
      return;
    }

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      clearSentenceSafetyTimer();
      resolve();
    };

    const utterance = new SpeechSynthesisUtterance(sentence);
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.lang = "en-IN";
    utterance.rate = Math.min(1.3, Math.max(0.75, rate || 0.98));
    utterance.pitch = Math.min(1.3, Math.max(0.7, pitch || 0.95));

    utterance.onend = done;
    utterance.onerror = done;

    // Generous per-sentence safety guard ONLY for hung browser engines (never cuts real speech)
    const safetyMs = Math.max(25000, sentence.length * 250);
    activeSentenceSafetyTimer = window.setTimeout(done, safetyMs);

    window.speechSynthesis.speak(utterance);
  });
}

async function speakSentencesViaBrowserVoice(
  sentences: string[],
  rate: number,
  pitch: number,
  sessionId: number,
  callbacks?: SpeakCallbacks,
  notice?: string
): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    callbacks?.onEngineUsed?.("browser-indian", "Browser speech synthesis is unavailable.");
    finishActiveCallback(sessionId);
    return;
  }

  const voices = await getLoadedVoicesFast();
  if (sessionId !== activeSpeakSessionId) return;

  const preferredVoice = pickIndianOrGbMaleVoice(voices);
  callbacks?.onEngineUsed?.("browser-indian", notice);
  callbacks?.onStart?.();

  // Chrome 15-second mid-sentence cutoff fix: resume speechSynthesis every 10s while speaking
  clearSpeechResumeInterval();
  activeSpeechResumeInterval = window.setInterval(() => {
    if (sessionId !== activeSpeakSessionId) {
      clearSpeechResumeInterval();
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
    }
  }, 10000);

  try {
    for (const sentence of sentences) {
      if (sessionId !== activeSpeakSessionId) return;
      await speakSingleBrowserSentence(sentence, preferredVoice, rate, pitch, sessionId);
    }
  } finally {
    clearSpeechResumeInterval();
    finishActiveCallback(sessionId);
  }
}

function playSingleMp3Blob(blob: Blob, sessionId: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (sessionId !== activeSpeakSessionId) {
      resolve(false);
      return;
    }

    const audioUrl = URL.createObjectURL(blob);
    activeAudioUrl = audioUrl;
    const audio = new Audio(audioUrl);
    activeAudio = audio;

    let settled = false;
    const cleanup = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearSentenceSafetyTimer();
      audio.onplay = null;
      audio.onpause = null;
      audio.onended = null;
      audio.onerror = null;
      if (activeAudioUrl === audioUrl) {
        URL.revokeObjectURL(audioUrl);
        activeAudioUrl = null;
      } else {
        URL.revokeObjectURL(audioUrl);
      }
      if (activeAudio === audio) {
        activeAudio = null;
      }
      resolve(ok);
    };

    audio.onended = () => cleanup(true);
    audio.onerror = () => cleanup(false);
    audio.onpause = () => {
      if (!audio.ended) {
        cleanup(false);
      }
    };

    audio.play().catch(() => cleanup(false));
  });
}

async function speakSentencesViaCloudOrElevenLabs(
  sentences: string[],
  engine: "google-indian" | "elevenlabs",
  settings: VoiceSettings,
  rate: number,
  pitch: number,
  sessionId: number,
  callbacks?: SpeakCallbacks
): Promise<void> {
  callbacks?.onEngineUsed?.(engine);

  for (let i = 0; i < sentences.length; i++) {
    if (sessionId !== activeSpeakSessionId) return;

    const currentSentence = sentences[i];
    const nextSentence = sentences[i + 1];

    // Pre-fetch the next sentence in parallel while current sentence downloads/plays
    if (engine === "google-indian" && nextSentence) {
      void fetchCloudTtsBlob(nextSentence, settings);
    }

    const blob =
      engine === "elevenlabs"
        ? await fetchElevenLabsBlob(currentSentence, settings)
        : await fetchCloudTtsBlob(currentSentence, settings);

    if (sessionId !== activeSpeakSessionId) return;

    if (!blob) {
      // Seamless fallback for remaining sentences if remote TTS fails mid-queue
      await speakSentencesViaBrowserVoice(
        sentences.slice(i),
        rate,
        pitch,
        sessionId,
        callbacks
      );
      return;
    }

    const playedCleanly = await playSingleMp3Blob(blob, sessionId);
    if (sessionId !== activeSpeakSessionId) return;

    if (!playedCleanly) {
      await speakSentencesViaBrowserVoice(
        sentences.slice(i),
        rate,
        pitch,
        sessionId,
        callbacks
      );
      return;
    }
  }

  finishActiveCallback(sessionId);
}

export async function speakWithTrainerVoice(
  rawText: string,
  settings: VoiceSettings,
  callbacks?: SpeakCallbacks
): Promise<void> {
  stopTrainerVoice();
  const sessionId = activeSpeakSessionId;

  // MANDATORY SAP R2R PRONUNCIATION SANITIZER BEFORE EVERY UTTERANCE
  const phoneticText = formatTextForSpeech(rawText);
  if (!phoneticText) {
    callbacks?.onEnd?.();
    return;
  }

  // Split long text into individual sentences so neither Cloud TTS nor browser speechSynthesis truncates
  const sentences = splitIntoSpeechSentences(phoneticText);
  if (sentences.length === 0) {
    callbacks?.onEnd?.();
    return;
  }

  activeOnEndCb = callbacks?.onEnd || null;
  callbacks?.onStart?.();

  const rate = Math.min(1.25, Math.max(0.8, settings.speechRate ?? 0.98));
  const pitch = settings.speechPitch ?? 0.95;

  // OPTIONAL MODE: ElevenLabs Cloned Voice
  if (settings.voiceEngine === "elevenlabs") {
    const hasElevenLabs =
      Boolean(settings.elevenLabsApiKey.trim()) &&
      Boolean(settings.elevenLabsVoiceId.trim());

    if (hasElevenLabs) {
      await speakSentencesViaCloudOrElevenLabs(
        sentences,
        "elevenlabs",
        settings,
        rate,
        pitch,
        sessionId,
        callbacks
      );
      return;
    }
  }

  // PRIMARY ENGINE: Google Cloud TTS (if configured), otherwise instant browser Web Speech
  const hasCloudTts = await checkCloudTtsAvailability();
  if (sessionId !== activeSpeakSessionId) return;

  if (hasCloudTts) {
    await speakSentencesViaCloudOrElevenLabs(
      sentences,
      "google-indian",
      settings,
      rate,
      pitch,
      sessionId,
      callbacks
    );
    return;
  }

  // INSTANT ZERO-DELAY BROWSER SPEECH SYNTHESIS (sentence-queued with 10s resume keep-alive)
  await speakSentencesViaBrowserVoice(sentences, rate, pitch, sessionId, callbacks);
}

export const speakText = speakWithTrainerVoice;
