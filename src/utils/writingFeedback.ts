export interface WritingCheckItem {
  id: string;
  label: string;
  passed: boolean;
  tipAr: string;
}

export interface WritingFeedbackReport {
  wordCount: number;
  checks: WritingCheckItem[];
  scorePercent: number;
}

/**
 * Deterministic, offline, rule-based feedback for learner writing drafts.
 * Never claims to be AI writing evaluation.
 */
export function evaluateWritingDraft(
  draft: string,
  options: {
    minWords: number;
    targetKeywords?: string[];
  },
): WritingFeedbackReport {
  const trimmed = draft.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const lower = trimmed.toLowerCase();

  const startsCapital = /^[A-Z]/.test(trimmed);
  const endsPunctuation = /[.!?]$/.test(trimmed);
  const meetsLength = wordCount >= options.minWords;
  const hasKeywords =
    !options.targetKeywords ||
    options.targetKeywords.length === 0 ||
    options.targetKeywords.some((kw) => lower.includes(kw.toLowerCase()));

  const checks: WritingCheckItem[] = [
    {
      id: 'length',
      label: `At least ${options.minWords} words (${wordCount})`,
      passed: meetsLength,
      tipAr: `حاول كتابة ما لا يقل عن ${options.minWords} كلمة لتطوير الفكرة بوضوح.`,
    },
    {
      id: 'capital',
      label: 'Starts with a capital letter',
      passed: startsCapital,
      tipAr: 'تبدأ الجملة الإنجليزية دائماً بحرف كبير.',
    },
    {
      id: 'punctuation',
      label: 'Ends with punctuation (. ! ?)',
      passed: endsPunctuation,
      tipAr: 'اختم الجملة أو الفقرة بنقطة أو علامة مناسبة.',
    },
  ];

  if (options.targetKeywords && options.targetKeywords.length > 0) {
    checks.push({
      id: 'keywords',
      label: `Uses a target phrase (${options.targetKeywords.slice(0, 3).join(' / ')})`,
      passed: hasKeywords,
      tipAr: 'استخدم إحدى الروابط أو العبارات المقترحة لتعزيز التماسك.',
    });
  }

  const passedCount = checks.filter((c) => c.passed).length;
  const scorePercent = Math.round((passedCount / checks.length) * 100);

  return { wordCount, checks, scorePercent };
}
