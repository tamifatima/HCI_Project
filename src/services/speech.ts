// Web Speech API wrappers: text-to-speech and speech recognition.
import type { Language } from '../types';
import { SPEECH_TAG } from '../locales';

// ---------- Text to speech ----------
export function ttsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 800); // some browsers never fire voiceschanged
  });
}

/** Find a voice that really speaks the language; never read Urdu with an English voice. */
export async function findVoice(lang: Language): Promise<SpeechSynthesisVoice | null> {
  if (!ttsSupported()) return null;
  const voices = await loadVoices();
  const prefix = lang === 'ur' ? 'ur' : 'en';
  const matches = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix));
  if (!matches.length) return null;
  const preferred = lang === 'ur' ? ['ur-pk', 'ur-in'] : ['en-in', 'en-gb', 'en-us'];
  for (const p of preferred) {
    const v = matches.find((m) => m.lang.toLowerCase().replace('_', '-') === p);
    if (v) return v;
  }
  return matches[0];
}

export type SpeakResult = 'ok' | 'no-tts' | 'no-voice';

export async function speak(text: string, lang: Language, handlers: { onStart?: () => void; onEnd?: () => void } = {}): Promise<SpeakResult> {
  if (!ttsSupported()) return 'no-tts';
  const voice = await findVoice(lang);
  if (!voice) return 'no-voice';
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.92; // slightly slower for clarity
  u.onstart = () => handlers.onStart?.();
  u.onend = () => handlers.onEnd?.();
  u.onerror = () => handlers.onEnd?.();
  synth.speak(u);
  return 'ok';
}

export function stopSpeaking(): void {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

// ---------- Speech recognition ----------
interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => RecognitionLike;

function getCtor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function recognitionSupported(): boolean {
  return getCtor() !== null;
}

export type RecognitionError = 'permission' | 'no-speech' | 'network' | 'language' | 'aborted' | 'other';

export interface RecognitionSession {
  stop: () => void;
  abort: () => void;
}

export function startRecognition(
  lang: Language,
  handlers: {
    onInterim: (text: string) => void;
    onFinal: (text: string) => void;
    onError: (err: RecognitionError) => void;
    onEnd: () => void;
  },
): RecognitionSession | null {
  const Ctor = getCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = SPEECH_TAG[lang];
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  let finalText = '';
  rec.onresult = (e) => {
    let interim = '';
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText += r[0].transcript;
      else interim += r[0].transcript;
    }
    if (interim) handlers.onInterim(interim);
  };
  rec.onerror = (e) => {
    const map: Record<string, RecognitionError> = {
      'not-allowed': 'permission',
      'service-not-allowed': 'permission',
      'no-speech': 'no-speech',
      network: 'network',
      'language-not-supported': 'language',
      aborted: 'aborted',
    };
    handlers.onError(map[e.error] ?? 'other');
  };
  rec.onend = () => {
    if (finalText.trim()) handlers.onFinal(finalText.trim());
    handlers.onEnd();
  };
  try {
    rec.start();
  } catch {
    handlers.onError('other');
    return null;
  }
  return { stop: () => rec.stop(), abort: () => rec.abort() };
}
