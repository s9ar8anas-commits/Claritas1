import { ExerciseQuestion } from '../types/claritas';

export function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?,;:]+$/g, '')
    .replace(/\s+/g, ' ');
}

export interface AnswerValidation {
  isCorrect: boolean;
  displayLearnerAnswer: string;
}

export function validateExerciseAnswer(
  question: ExerciseQuestion,
  payload: {
    selectedIndex?: number | null;
    textInput?: string;
    selectedBoolean?: boolean | null;
    orderedTokens?: string[];
    matchedPairs?: Record<string, string>;
  },
): AnswerValidation {
  switch (question.type) {
    case 'multiple_choice': {
      const idx = payload.selectedIndex ?? -1;
      const optionLabel = question.options?.[idx] ?? 'No answer';
      return {
        isCorrect: idx === question.correctIndex,
        displayLearnerAnswer: optionLabel,
      };
    }

    case 'fill_blank':
    case 'error_correction': {
      const raw = (payload.textInput ?? '').trim();
      const norm = normalizeText(raw);
      const accepted = (question.acceptedAnswers ?? [question.correctAnswerDisplay]).map(normalizeText);
      return {
        isCorrect: norm.length > 0 && accepted.includes(norm),
        displayLearnerAnswer: raw || '(empty)',
      };
    }

    case 'true_false': {
      const chosen = payload.selectedBoolean;
      return {
        isCorrect: typeof chosen === 'boolean' && chosen === question.correctBoolean,
        displayLearnerAnswer: chosen === true ? 'True' : chosen === false ? 'False' : 'No answer',
      };
    }

    case 'sentence_order': {
      const built = (payload.orderedTokens ?? []).join(' ').trim();
      const target = (question.correctOrder ?? []).join(' ').trim();
      return {
        isCorrect: normalizeText(built) === normalizeText(target),
        displayLearnerAnswer: built || '(empty)',
      };
    }

    case 'word_match': {
      const pairs = question.pairs ?? [];
      const chosen = payload.matchedPairs ?? {};
      const allCorrect =
        pairs.length > 0 &&
        pairs.every((p) => normalizeText(chosen[p.left] ?? '') === normalizeText(p.right));
      const summary = pairs.map((p) => `${p.left} → ${chosen[p.left] ?? '?'}`).join(', ');
      return {
        isCorrect: allCorrect,
        displayLearnerAnswer: summary,
      };
    }

    default:
      return { isCorrect: false, displayLearnerAnswer: '' };
  }
}
