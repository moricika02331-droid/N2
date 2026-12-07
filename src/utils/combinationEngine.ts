import { CombinationRule } from '../types/keyboard';

/**
 * Normalizes a rule sequence like "ক+্+ষ" into "ক্‌ষ" (stripped of '+' separators)
 * while preserving literal '+' if someone wrote "++" or trailing "+".
 */
export function normalizeSequence(sequence: string): string {
  if (!sequence.includes('+')) return sequence;
  return sequence.split('+').join('');
}

export interface CombinationMatch {
  matchedLength: number;
  replacement: string;
  rule: CombinationRule;
}

/**
 * Checks if the text immediately preceding the cursor ends with any enabled combination rule.
 */
export function findMatchingCombination(
  textBeforeCursor: string,
  rules: CombinationRule[]
): CombinationMatch | null {
  const enabled = rules
    .filter((r) => r.enabled && r.sequence.trim().length > 0)
    .map((r) => ({ rule: r, target: normalizeSequence(r.sequence.trim()) }))
    .filter((item) => item.target.length > 0)
    .sort((a, b) => b.target.length - a.target.length);

  for (const item of enabled) {
    if (textBeforeCursor.endsWith(item.target)) {
      return {
        matchedLength: item.target.length,
        replacement: item.rule.output,
        rule: item.rule,
      };
    }
  }
  return null;
}
