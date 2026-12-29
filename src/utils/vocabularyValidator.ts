import { StructuredVocabularyPayload, VocabularyCategory } from '../types/claritas';

export const VOCABULARY_CATEGORIES: readonly VocabularyCategory[] = [
  'word',
  'collocation',
  'phrasal_verb',
  'idiom',
  'expression',
  'sentence_structure',
] as const;

export interface VocabularyValidationResult {
  valid: boolean;
  errors: string[];
  data?: StructuredVocabularyPayload;
}

const REQUIRED_TEXT_FIELDS: readonly (keyof StructuredVocabularyPayload)[] = [
  'target_phrase_en',
  'definition_en',
  'example_en',
  'arabic_explanation',
  'common_mistake_en',
  'arabic_tip',
] as const;

function hasArabicScript(value: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);
}

/**
 * Validates raw parsed data against Claritas's strict structured vocabulary format
 * before allowing persistence into the local database.
 */
export function validateVocabularyPayload(input: unknown): VocabularyValidationResult {
  const errors: string[] = [];

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return {
      valid: false,
      errors: ['Input must be a single JSON object.'],
    };
  }

  const record = input as Record<string, unknown>;

  for (const field of REQUIRED_TEXT_FIELDS) {
    const raw = record[field];
    if (typeof raw !== 'string' || raw.trim().length === 0) {
      errors.push(`Field "${field}" is required and must be a non-empty string.`);
    }
  }

  const category = record.category;
  if (typeof category !== 'string' || !VOCABULARY_CATEGORIES.includes(category as VocabularyCategory)) {
    errors.push(
      `Field "category" must be one of: ${VOCABULARY_CATEGORIES.join(', ')}.`,
    );
  }

  if (typeof record.arabic_explanation === 'string' && record.arabic_explanation.trim().length > 0) {
    if (!hasArabicScript(record.arabic_explanation)) {
      errors.push('Field "arabic_explanation" must contain Modern Standard Arabic text.');
    }
  }

  if (typeof record.arabic_tip === 'string' && record.arabic_tip.trim().length > 0) {
    if (!hasArabicScript(record.arabic_tip)) {
      errors.push('Field "arabic_tip" must contain Modern Standard Arabic text.');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    data: {
      target_phrase_en: (record.target_phrase_en as string).trim(),
      category: category as VocabularyCategory,
      definition_en: (record.definition_en as string).trim(),
      example_en: (record.example_en as string).trim(),
      arabic_explanation: (record.arabic_explanation as string).trim(),
      common_mistake_en: (record.common_mistake_en as string).trim(),
      arabic_tip: (record.arabic_tip as string).trim(),
    },
  };
}

export function parseAndValidateVocabularyJson(rawJson: string): VocabularyValidationResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return { valid: false, errors: ['Please enter a vocabulary JSON object.'] };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    return { valid: false, errors: [`JSON parse error: ${message}`] };
  }

  return validateVocabularyPayload(parsed);
}

export function formatCategoryLabel(category: VocabularyCategory): string {
  const labels: Record<VocabularyCategory, string> = {
    word: 'Word',
    collocation: 'Collocation',
    phrasal_verb: 'Phrasal verb',
    idiom: 'Idiom',
    expression: 'Expression',
    sentence_structure: 'Sentence structure',
  };
  return labels[category];
}
