import { ArabicFontScale } from '../../types/claritas';
import { useClaritasStore } from '../../store/useClaritasStore';
import { ArabicInlineText } from './BilingualText';

interface ArabicExplanationBlockProps {
  label?: string;
  title?: string;
  explanation?: string;
  text?: string;
  tip?: string;
  tipLabel?: string;
  fontScale?: ArabicFontScale;
  compact?: boolean;
}

const SCALE_CLASSES: Record<ArabicFontScale, string> = {
  standard: 'text-[15px]',
  comfortable: 'text-[16.5px]',
  large: 'text-[18px]',
};

/**
 * Clean RTL surface for Modern Standard Arabic educational explanations.
 * Minimizes visual clutter while isolating embedded English phrases with <bdi>.
 */
export function ArabicExplanationBlock({
  label,
  title,
  explanation,
  text,
  tip,
  tipLabel = 'نصيحة',
  fontScale,
  compact = false,
}: ArabicExplanationBlockProps) {
  const storedScale = useClaritasStore((s) => s.snapshot.settings.arabicFontScale);
  const resolvedScale = fontScale ?? storedScale;
  const heading = label ?? title;
  const body = explanation ?? text ?? '';
  const headingIsArabic = heading ? /[\u0600-\u06FF]/.test(heading) : false;

  return (
    <div
      className={`rounded-xl bg-[#F4F6FB] dark:bg-[#131C32] border border-slate-200/80 dark:border-slate-700/40 ${
        compact ? 'px-4 py-3' : 'px-5 py-4'
      }`}
    >
      {heading && (
        <p
          dir={headingIsArabic ? 'rtl' : 'ltr'}
          className={`text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5 ${
            headingIsArabic ? 'text-right font-arabic' : 'text-left'
          }`}
        >
          {heading}
        </p>
      )}

      <p
        dir="rtl"
        lang="ar"
        className={`font-arabic text-[#0F172A] dark:text-[#E8EDF7] text-right ${SCALE_CLASSES[resolvedScale]}`}
      >
        <ArabicInlineText text={body} />
      </p>

      {tip && (
        <div
          dir="rtl"
          lang="ar"
          className="mt-2.5 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/40 text-right"
        >
          <span className="font-arabic text-xs font-semibold text-[#3B82F6] dark:text-[#A78BFA] ml-2">
            {tipLabel}:
          </span>
          <ArabicInlineText
            text={tip}
            className="text-sm text-slate-600 dark:text-slate-300"
          />
        </div>
      )}
    </div>
  );
}
