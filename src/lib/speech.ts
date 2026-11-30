import { getLanguageMeta } from '@/i18n/languages';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => SpeechRecognitionInstance;

export function getSpeechRecognitionCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && ('Audio' in window || 'speechSynthesis' in window);
}

export function startVoiceRecognition(params: {
  languageCode: string;
  onResult: (transcript: string) => void;
  onError: (msg: string) => void;
  onEnd?: () => void;
}): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    params.onError(
      'Voice microphone requires Google Chrome or Microsoft Edge. Please type your question below.'
    );
    return null;
  }

  const meta = getLanguageMeta(params.languageCode);
  const recognition = new Ctor();
  recognition.lang = meta.bcp47;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript ?? '';
    if (transcript) params.onResult(transcript);
  };

  recognition.onerror = (ev) => {
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
      params.onError(
        'Microphone access was blocked in this window/preview. Allow mic permission in Chrome/Edge or type your question.'
      );
      return;
    }
    if (ev.error === 'network') {
      params.onError(
        'Browser speech-to-text needs an active Chrome/Edge speech connection (unavailable in embedded previews). You can type or tap any Quick Question below!'
      );
      return;
    }
    params.onError(`Voice input unavailable (${ev.error}). You can type your question below.`);
  };

  recognition.onend = () => {
    params.onEnd?.();
  };

  try {
    recognition.start();
    return () => {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors
      }
    };
  } catch {
    params.onError('Could not start microphone capture.');
    return null;
  }
}

const CURRENCY_UNITS: Record<string, { rs: string; qtl: string; kg: string; pts: string }> = {
  kn: { rs: 'ರೂಪಾಯಿ', qtl: 'ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್', kg: 'ಪ್ರತಿ ಕಿಲೋಗ್ರಾಂ', pts: 'ಪಾಯಿಂಟ್‌ಗಳು' },
  hi: { rs: 'रुपये', qtl: 'प्रति क्विंटल', kg: 'प्रति किलो', pts: 'अंक' },
  mr: { rs: 'रुपये', qtl: 'प्रति क्विंटल', kg: 'प्रति किलो', pts: 'गुण' },
  ta: { rs: 'ரூபாய்', qtl: 'ஒரு குவிண்டால்', kg: 'ஒரு கிலோ', pts: 'புள்ளிகள்' },
  te: { rs: 'రూపాయలు', qtl: 'క్వింటాలుకు', kg: 'కిలోకు', pts: 'పాయింట్లు' },
  ml: { rs: 'രൂപ', qtl: 'ക്വിന്റലിന്', kg: 'കിലോയ്ക്ക്', pts: 'പോയിന്റുകൾ' },
  gu: { rs: 'રૂપિયા', qtl: 'પ્રતિ ક્વિન્ટલ', kg: 'પ્રતિ કિલો', pts: 'પોઇન્ટ્સ' },
  bn: { rs: 'টাকা', qtl: 'প্রতি কুইন্টাল', kg: 'প্রতি কেজি', pts: 'পয়েন্ট' },
  pa: { rs: 'ਰੁਪਏ', qtl: 'ਪ੍ਰਤੀ ਕੁਇੰਟਲ', kg: 'ਪ੍ਰਤੀ ਕਿਲੋ', pts: 'ਅੰਕ' },
  ur: { rs: 'روپے', qtl: 'فی کوئنٹل', kg: 'فی کلو', pts: 'پوائنٹس' },
  or: { rs: 'ଟଙ୍କା', qtl: 'ପ୍ରତି କ୍ୱିଣ୍ଟାଲ', kg: 'ପ୍ରତି କିଲୋ', pts: 'ପଏଣ୍ଟ' },
  as: { rs: 'টকা', qtl: 'প্ৰতি কুইণ্টাল', kg: 'প্ৰতি কেজি', pts: 'পইণ্ট' },
  ne: { rs: 'रुपैयाँ', qtl: 'प्रति क्विन्टल', kg: 'प्रति केजी', pts: 'अंक' },
};

/**
 * Normalizes markdown, currency symbols, and noisy punctuation so TTS reads smoothly.
 */
export function cleanTextForSpeech(text: string, languageCode: string): string {
  if (!text) return '';

  let cleaned = text;
  cleaned = cleaned.replace(/^\s*\*\*.*?(?:Agent|Advisory|Doctor|Assistant).*?\*\*\s*/gi, '');
  cleaned = cleaned.replace(/^\s*\[.*?(?:Agent|Advisory|Doctor).*?\]\s*/gi, '');

  const unit = CURRENCY_UNITS[languageCode];
  if (unit) {
    cleaned = cleaned.replace(/₹\s*([0-9,]+)/g, `$1 ${unit.rs}`);
    cleaned = cleaned.replace(/\/qtl/gi, ` ${unit.qtl}`);
    cleaned = cleaned.replace(/\/kg/gi, ` ${unit.kg}`);
    cleaned = cleaned.replace(/\bpts\b/gi, ` ${unit.pts}`);
  } else {
    cleaned = cleaned.replace(/₹\s*([0-9,]+)/g, '$1 rupees');
    cleaned = cleaned.replace(/\/qtl/gi, ' per quintal');
    cleaned = cleaned.replace(/\/kg/gi, ' per kilogram');
    cleaned = cleaned.replace(/\bpts\b/gi, ' points');
  }

  cleaned = cleaned
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/#+\s+/g, '')
    .replace(/^[•\-\*]\s+/gm, '')
    .replace(/`[^`]*`/g, '')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\([^\)]*?(?:unconfirmed|screening|heuristic|fallback|beta)[^\)]*?\)/gi, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[•\~\|\^\<\>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned;
}

function splitIntoChunks(text: string, maxChars = 155): string[] {
  if (text.length <= maxChars) return [text];

  const sentences = text.match(/[^.!?।\n]+[.!?।\n]*/g) || [text];
  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if ((current + ' ' + trimmed).trim().length <= maxChars) {
      current = (current + ' ' + trimmed).trim();
    } else {
      if (current) chunks.push(current);
      if (trimmed.length <= maxChars) {
        current = trimmed;
      } else {
        const words = trimmed.split(' ');
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length <= maxChars) {
            sub = (sub + ' ' + w).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = w.length > maxChars ? w.slice(0, maxChars) : w;
          }
        }
        current = sub;
      }
    }
  }

  if (current) chunks.push(current);
  return chunks.slice(0, 5);
}

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let activeUtterance: SpeechSynthesisUtterance | null = null;
let sharedAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbortController: AbortController | null = null;
let isAudioPlaying = false;
let playbackToken = 0;

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

/**
 * Unlocks HTMLAudioElement synchronously inside a user click/submit event so async TTS
 * replies after an API round-trip are never blocked by browser autoplay restrictions.
 */
export function primeAudioPlayback(): void {
  const audio = getSharedAudio();
  if (!audio || isAudioPlaying) return;
  try {
    audio.muted = true;
    audio.src = SILENT_WAV_DATA_URI;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }).catch(() => {
        audio.muted = false;
      });
    } else {
      audio.muted = false;
    }
  } catch {
    audio.muted = false;
  }
}

export interface SpeakOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
  rate?: number;
  pitch?: number;
}

function findBestVoice(langMeta: { bcp47: string; code: string; name: string }): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const bcp = langMeta.bcp47.toLowerCase();
  const code = langMeta.code.toLowerCase();
  const name = langMeta.name.toLowerCase();

  return (
    voices.find((v) => v.lang.toLowerCase() === bcp) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(code + '-')) ??
    voices.find((v) => v.name.toLowerCase().includes(name)) ??
    (code !== 'en'
      ? voices.find((v) => v.lang.toLowerCase() === 'hi-in' || v.name.toLowerCase().includes('hindi')) ??
        voices.find((v) => v.lang.toLowerCase() === 'en-in' || v.name.toLowerCase().includes('india'))
      : undefined) ??
    voices.find((v) => v.default) ??
    voices[0] ??
    null
  );
}

function speakWithBrowserSynth(
  cleaned: string,
  languageCode: string,
  token: number,
  options?: SpeakOptions
): boolean {
  if (token !== playbackToken) return false;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    isAudioPlaying = false;
    options?.onEnd?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (synth.paused) synth.resume();

    setTimeout(() => {
      if (token !== playbackToken) return;
      const meta = getLanguageMeta(languageCode);
      const utterance = new SpeechSynthesisUtterance(cleaned);
      activeUtterance = utterance;

      const voice = findBestVoice(meta);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = meta.bcp47;
      }

      utterance.rate = options?.rate ?? (languageCode === 'en' ? 0.96 : 0.92);
      utterance.pitch = options?.pitch ?? 1.0;

      utterance.onstart = () => {
        if (token !== playbackToken) return;
        isAudioPlaying = true;
        options?.onStart?.();
      };

      utterance.onend = () => {
        if (token !== playbackToken) return;
        activeUtterance = null;
        isAudioPlaying = false;
        options?.onEnd?.();
      };

      utterance.onerror = (e) => {
        if (token !== playbackToken) return;
        activeUtterance = null;
        isAudioPlaying = false;
        options?.onError?.(e);
        options?.onEnd?.();
      };

      synth.speak(utterance);
    }, 45);
    return true;
  } catch (err) {
    activeUtterance = null;
    isAudioPlaying = false;
    options?.onError?.(err);
    options?.onEnd?.();
    return false;
  }
}

function revokeActiveUrl() {
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

/**
 * Speaks text across all 22 Indian scheduled languages using fetched server neural MP3 chunks,
 * reusing a gesture-unlocked audio element and falling back safely to browser synthesis only on error.
 */
export function speakText(
  text: string,
  languageCode: string,
  options?: SpeakOptions
): boolean {
  stopSpeaking();
  const token = ++playbackToken;

  const cleaned = cleanTextForSpeech(text, languageCode);
  if (!cleaned) {
    options?.onEnd?.();
    return false;
  }

  const chunks = splitIntoChunks(cleaned, 155);
  const audio = getSharedAudio();
  if (chunks.length === 0 || !audio) {
    return speakWithBrowserSynth(cleaned, languageCode, token, options);
  }

  const abortController = new AbortController();
  activeAbortController = abortController;
  isAudioPlaying = true;
  let startedNotified = false;

  const fetchChunkBlobUrl = async (chunkText: string): Promise<string> => {
    const url = `/api/ai/speak?lang=${encodeURIComponent(languageCode)}&text=${encodeURIComponent(chunkText)}`;
    const res = await fetch(url, { signal: abortController.signal });
    if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
    const blob = await res.blob();
    if (blob.size === 0) throw new Error('Empty audio payload');
    return URL.createObjectURL(blob);
  };

  void (async () => {
    try {
      let nextPromise: Promise<string> | null = fetchChunkBlobUrl(chunks[0]);

      for (let i = 0; i < chunks.length; i += 1) {
        if (token !== playbackToken || !nextPromise) return;
        const currentUrl = await nextPromise;
        if (token !== playbackToken) {
          URL.revokeObjectURL(currentUrl);
          return;
        }

        // Prefetch the next sentence in parallel while playing the current chunk
        nextPromise = i + 1 < chunks.length ? fetchChunkBlobUrl(chunks[i + 1]) : null;

        await new Promise<void>((resolve, reject) => {
          revokeActiveUrl();
          activeObjectUrl = currentUrl;
          audio.muted = false;
          audio.src = currentUrl;

          audio.onplay = () => {
            if (token !== playbackToken) return;
            if (!startedNotified) {
              startedNotified = true;
              options?.onStart?.();
            }
          };

          audio.onended = () => {
            revokeActiveUrl();
            resolve();
          };

          audio.onerror = () => {
            revokeActiveUrl();
            reject(new Error('Audio element playback failed'));
          };

          audio.play().catch((err) => {
            revokeActiveUrl();
            reject(err);
          });
        });
      }

      if (token === playbackToken) {
        isAudioPlaying = false;
        options?.onEnd?.();
      }
    } catch (err) {
      if (token !== playbackToken) return;
      if (err instanceof DOMException && err.name === 'AbortError') return;
      speakWithBrowserSynth(cleaned, languageCode, token, options);
    }
  })();

  return true;
}

export function isCurrentlySpeaking(): boolean {
  return isAudioPlaying || activeUtterance !== null;
}

export function stopSpeaking(): void {
  playbackToken += 1;

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // Ignore abort errors
    }
    activeAbortController = null;
  }

  if (sharedAudio) {
    try {
      sharedAudio.onplay = null;
      sharedAudio.onended = null;
      sharedAudio.onerror = null;
      sharedAudio.pause();
      sharedAudio.removeAttribute('src');
      sharedAudio.load();
    } catch {
      // Ignore pause errors
    }
  }
  revokeActiveUrl();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synth cancel errors
    }
  }

  activeUtterance = null;
  isAudioPlaying = false;
}
