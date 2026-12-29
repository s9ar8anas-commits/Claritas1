import { segmentArabicWithEmbeddedLatin } from '../../utils/bidi';

interface BilingualTextProps {
  text: string;
  className?: string;
}

/**
 * Renders Modern Standard Arabic prose inside an RTL <bdi> boundary while
 * isolating embedded English words or expressions as LTR <bdi> runs so
 * punctuation and word order never invert.
 */
export function ArabicInlineText({ text, className = '' }: BilingualTextProps) {
  const segments = segmentArabicWithEmbeddedLatin(text);

  return (
    <bdi dir="rtl" lang="ar" className={`font-arabic ${className}`}>
      {segments.map((segment, index) =>
        segment.direction === 'ltr' ? (
          <bdi
            key={`${index}-${segment.text}`}
            dir="ltr"
            lang="en"
            className="font-sans font-medium mx-0.5 text-[#0F1B2D] dark:text-[#F1F5F9]"
          >
            {segment.text}
          </bdi>
        ) : (
          <span key={`${index}-${segment.text}`}>{segment.text}</span>
        ),
      )}
    </bdi>
  );
}

interface EnglishTermProps {
  text: string;
  className?: string;
}

export function EnglishTerm({ text, className = '' }: EnglishTermProps) {
  return (
    <bdi dir="ltr" lang="en" className={`font-sans ${className}`}>
      {text}
    </bdi>
  );
}

export function BilingualText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
  forceArabic?: boolean;
}) {
  return <ArabicInlineText text={text} className={className} />;
}
