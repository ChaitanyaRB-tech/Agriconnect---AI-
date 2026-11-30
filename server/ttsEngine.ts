export interface TtsAudioResult {
  buffer: Buffer;
  contentType: string;
  resolvedLang: string;
}

const DIRECT_TTS_LANGS = new Set([
  'en',
  'hi',
  'kn',
  'ta',
  'te',
  'ml',
  'mr',
  'gu',
  'bn',
  'pa',
  'ur',
  'ne',
]);

const SCRIPT_FALLBACK_LANG: Record<string, string> = {
  sa: 'hi',
  kok: 'mr',
  mai: 'hi',
  doi: 'hi',
  brx: 'hi',
  sd: 'hi',
  as: 'bn',
  mni: 'bn',
  ks: 'ur',
  or: 'hi',
  sat: 'hi',
};

/**
 * Converts Odia Unicode characters (U+0B00..U+0B7F) to parallel Devanagari codepoints
 * so the Hindi neural TTS voice pronounces Odia words cleanly instead of dropping glyphs.
 */
function transliterateOdiaToDevanagari(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 0x0b01 && code <= 0x0b6f) {
      if (code === 0x0b5c) {
        out += '\u095c';
      } else if (code === 0x0b5d) {
        out += '\u095d';
      } else {
        out += String.fromCharCode(code - 0x0b00 + 0x0900);
      }
    } else if (code === 0x0b71) {
      out += '\u0935';
    } else {
      out += input[i];
    }
  }
  return out;
}

function containsOlChiki(input: string): boolean {
  return /[\u1c50-\u1c7f]/.test(input);
}

/**
 * Resolves the requested Indian scheduled language to a working neural TTS endpoint
 * and normalizes script characters if needed so all 22 scheduled languages return playable MP3 audio.
 */
export async function synthesizeSpeechAudio(
  rawText: string,
  requestedLang: string
): Promise<TtsAudioResult> {
  const lang = requestedLang.trim().toLowerCase() || 'en';
  let resolvedLang = DIRECT_TTS_LANGS.has(lang)
    ? lang
    : (SCRIPT_FALLBACK_LANG[lang] ?? 'en');

  let spokenText = rawText.trim().slice(0, 195);
  if (lang === 'or' && /[\u0b00-\u0b7f]/.test(spokenText)) {
    spokenText = transliterateOdiaToDevanagari(spokenText);
  }
  if (lang === 'sat' && containsOlChiki(spokenText)) {
    spokenText = spokenText.replace(/[\u1c50-\u1c7f]+/g, '').trim() || 'Namaste AgriConnect AI';
  }
  if (!spokenText) {
    spokenText = 'Namaste';
  }

  const fetchTts = async (tl: string, query: string): Promise<Buffer | null> => {
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(tl)}&client=tw-ob&q=${encodeURIComponent(query)}`;
    const response = await fetch(ttsUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Referer: 'https://translate.google.com/',
      },
    });
    if (!response.ok) return null;
    const arrayBuf = await response.arrayBuffer();
    return arrayBuf.byteLength > 0 ? Buffer.from(arrayBuf) : null;
  };

  let buffer = await fetchTts(resolvedLang, spokenText);
  if (!buffer && resolvedLang !== 'en') {
    resolvedLang = 'en';
    buffer = await fetchTts('en', spokenText);
  }

  if (!buffer) {
    throw new Error('Upstream TTS returned empty or failed response');
  }

  return {
    buffer,
    contentType: 'audio/mpeg',
    resolvedLang,
  };
}
