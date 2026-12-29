export interface BidiSegment {
  text: string;
  direction: 'ltr' | 'rtl';
}

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const LATIN_TOKEN_REGEX =
  /([A-Za-z][A-Za-z0-9'’-]*(?:\s+[A-Za-z0-9'’-]+)*(?:\s*\/\s*[A-Za-z0-9'’-]+)*)/g;

/**
 * Returns true if the given string contains any Arabic script characters.
 */
export function containsArabic(text: string): boolean {
  return ARABIC_CHAR_REGEX.test(text);
}

/**
 * Detects the dominant base direction of a prose block.
 */
export function detectTextDirection(text: string): 'ltr' | 'rtl' {
  return containsArabic(text) ? 'rtl' : 'ltr';
}

/**
 * Splits Arabic explanation prose into safe segments so embedded English words
 * or phrases can be wrapped in <bdi dir="ltr"> for clean bidirectional rendering.
 */
export function segmentArabicWithEmbeddedLatin(text: string): BidiSegment[] {
  if (!text) {
    return [];
  }

  const segments: BidiSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(LATIN_TOKEN_REGEX)) {
    const start = match.index ?? 0;
    const token = match[0];

    if (start > lastIndex) {
      segments.push({
        text: text.slice(lastIndex, start),
        direction: 'rtl',
      });
    }

    segments.push({
      text: token,
      direction: 'ltr',
    });

    lastIndex = start + token.length;
  }

  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex),
      direction: 'rtl',
    });
  }

  return segments;
}
