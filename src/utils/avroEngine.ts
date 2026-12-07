import { AvroRule } from '../types/keyboard';

interface PhoneticEntry {
  latin: string;
  bangla: string;
  kar?: string;
  isVowel?: boolean;
  isConsonant?: boolean;
}

const BASE_VOWELS: PhoneticEntry[] = [
  { latin: 'rri', bangla: 'ঋ', kar: 'ৃ', isVowel: true },
  { latin: 'OI', bangla: 'ঐ', kar: 'ৈ', isVowel: true },
  { latin: 'OU', bangla: 'ঔ', kar: 'ৌ', isVowel: true },
  { latin: 'oo', bangla: 'উ', kar: 'ু', isVowel: true },
  { latin: 'ee', bangla: 'ঈ', kar: 'ী', isVowel: true },
  { latin: 'ai', bangla: 'ঐ', kar: 'ৈ', isVowel: true },
  { latin: 'au', bangla: 'ঔ', kar: 'ৌ', isVowel: true },
  { latin: 'a', bangla: 'আ', kar: 'া', isVowel: true },
  { latin: 'A', bangla: 'আ', kar: 'া', isVowel: true },
  { latin: 'i', bangla: 'ই', kar: 'ি', isVowel: true },
  { latin: 'I', bangla: 'ঈ', kar: 'ী', isVowel: true },
  { latin: 'u', bangla: 'উ', kar: 'ু', isVowel: true },
  { latin: 'U', bangla: 'ঊ', kar: 'ূ', isVowel: true },
  { latin: 'e', bangla: 'এ', kar: 'ে', isVowel: true },
  { latin: 'E', bangla: 'এ', kar: 'ে', isVowel: true },
  { latin: 'O', bangla: 'ও', kar: 'ো', isVowel: true },
  { latin: 'o', bangla: 'অ', kar: '', isVowel: true },
];

const BASE_CONSONANTS: PhoneticEntry[] = [
  { latin: 'chh', bangla: 'ছ', isConsonant: true },
  { latin: 'kSh', bangla: 'ক্ষ', isConsonant: true },
  { latin: 'ksh', bangla: 'ক্ষ', isConsonant: true },
  { latin: 'Ng', bangla: 'ঙ', isConsonant: true },
  { latin: 'NG', bangla: 'ঞ', isConsonant: true },
  { latin: 'Rh', bangla: 'ঢ়', isConsonant: true },
  { latin: 'Sh', bangla: 'ষ', isConsonant: true },
  { latin: 'sh', bangla: 'শ', isConsonant: true },
  { latin: 'kh', bangla: 'খ', isConsonant: true },
  { latin: 'gh', bangla: 'ঘ', isConsonant: true },
  { latin: 'ch', bangla: 'চ', isConsonant: true },
  { latin: 'jh', bangla: 'ঝ', isConsonant: true },
  { latin: 'Th', bangla: 'ঠ', isConsonant: true },
  { latin: 'Dh', bangla: 'ঢ', isConsonant: true },
  { latin: 'th', bangla: 'থ', isConsonant: true },
  { latin: 'dh', bangla: 'ধ', isConsonant: true },
  { latin: 'ph', bangla: 'ফ', isConsonant: true },
  { latin: 'bh', bangla: 'ভ', isConsonant: true },
  { latin: 'ng', bangla: 'ং', isConsonant: false },
  { latin: 'k', bangla: 'ক', isConsonant: true },
  { latin: 'g', bangla: 'গ', isConsonant: true },
  { latin: 'c', bangla: 'চ', isConsonant: true },
  { latin: 'j', bangla: 'জ', isConsonant: true },
  { latin: 'T', bangla: 'ট', isConsonant: true },
  { latin: 'D', bangla: 'ড', isConsonant: true },
  { latin: 'N', bangla: 'ণ', isConsonant: true },
  { latin: 't', bangla: 'ত', isConsonant: true },
  { latin: 'd', bangla: 'দ', isConsonant: true },
  { latin: 'n', bangla: 'ন', isConsonant: true },
  { latin: 'p', bangla: 'প', isConsonant: true },
  { latin: 'f', bangla: 'ফ', isConsonant: true },
  { latin: 'b', bangla: 'ব', isConsonant: true },
  { latin: 'v', bangla: 'ভ', isConsonant: true },
  { latin: 'm', bangla: 'ম', isConsonant: true },
  { latin: 'z', bangla: 'য', isConsonant: true },
  { latin: 'Z', bangla: '্য', isConsonant: false },
  { latin: 'r', bangla: 'র', isConsonant: true },
  { latin: 'R', bangla: 'ড়', isConsonant: true },
  { latin: 'l', bangla: 'ল', isConsonant: true },
  { latin: 'S', bangla: 'শ', isConsonant: true },
  { latin: 's', bangla: 'স', isConsonant: true },
  { latin: 'h', bangla: 'হ', isConsonant: true },
  { latin: 'y', bangla: 'য়', isConsonant: true },
  { latin: 'Y', bangla: 'য়', isConsonant: true },
  { latin: 'w', bangla: 'ও', isConsonant: false },
  { latin: 'x', bangla: 'ক্স', isConsonant: true },
];

const EXTRA_SYMBOLS: Record<string, string> = {
  '^': 'ঁ',
  ':': 'ঃ',
  ',,': '্',
  '.': '।',
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
};

export function transliterateAvroWord(latinInput: string, rules: AvroRule[]): string {
  if (!latinInput) return '';

  // Collect enabled custom rules (category === 'custom' or any modified rule with a single clean bangla output)
  const customOverrides = rules
    .filter((r) => r.enabled && r.category === 'custom' && r.pattern.trim().length > 0 && !r.pattern.includes('/'))
    .sort((a, b) => b.pattern.length - a.pattern.length);

  // Also check if user disabled any standard pattern
  const disabledPatterns = new Set<string>();
  for (const r of rules) {
    if (!r.enabled) {
      r.pattern.split('/').forEach((p) => disabledPatterns.add(p.trim()));
    }
  }

  const allEntries: PhoneticEntry[] = [
    ...customOverrides.map((r) => ({
      latin: r.pattern.trim(),
      bangla: r.bangla.trim(),
      isConsonant: /^[\u0995-\u09B9\u09DC-\u09DF]$/.test(r.bangla.trim()),
      isVowel: false,
    })),
    ...BASE_VOWELS.filter((e) => !disabledPatterns.has(e.latin)),
    ...BASE_CONSONANTS.filter((e) => !disabledPatterns.has(e.latin)),
  ].sort((a, b) => b.latin.length - a.latin.length);

  let out = '';
  let i = 0;
  let prevWasConsonant = false;
  let prevWasVowel = false;

  while (i < latinInput.length) {
    // Check explicit hasanta ,,
    if (latinInput.slice(i, i + 2) === ',,') {
      out += '্';
      prevWasConsonant = false;
      prevWasVowel = false;
      i += 2;
      continue;
    }

    let matched: PhoneticEntry | null = null;
    for (const entry of allEntries) {
      if (latinInput.startsWith(entry.latin, i)) {
        matched = entry;
        break;
      }
    }

    if (matched) {
      if (matched.isVowel) {
        if (prevWasConsonant) {
          // Attach kar (for 'o', kar is empty string which suppresses implicit অ unless user wants ও via 'O')
          out += matched.kar ?? matched.bangla;
        } else if (prevWasVowel && matched.latin === 'o') {
          out += 'ও';
        } else {
          out += matched.bangla;
        }
        prevWasConsonant = false;
        prevWasVowel = true;
      } else if (matched.isConsonant) {
        if (prevWasConsonant) {
          // Automatic conjunct join with hasanta unless previous ended with ং
          out += '্' + matched.bangla;
        } else {
          out += matched.bangla;
        }
        prevWasConsonant = true;
        prevWasVowel = false;
      } else {
        out += matched.bangla;
        prevWasConsonant = false;
        prevWasVowel = false;
      }
      i += matched.latin.length;
      continue;
    }

    const ch = latinInput[i];
    if (EXTRA_SYMBOLS[ch]) {
      out += EXTRA_SYMBOLS[ch];
      prevWasConsonant = false;
      prevWasVowel = false;
    } else {
      out += ch;
      prevWasConsonant = false;
      prevWasVowel = false;
    }
    i += 1;
  }

  return out;
}

export function getAvroCandidates(latinWord: string, rules: AvroRule[]): string[] {
  if (!latinWord) return [];
  const primary = transliterateAvroWord(latinWord, rules);
  const candidates = new Set<string>([primary]);

  // Offer helpful variants (e.g., trailing অ vs ও, or raw latin)
  if (latinWord.endsWith('o') && latinWord.length > 1) {
    const withOkar = transliterateAvroWord(latinWord.slice(0, -1) + 'O', rules);
    candidates.add(withOkar);
  }
  if (latinWord.includes('sh')) {
    candidates.add(transliterateAvroWord(latinWord.replace(/sh/g, 'Sh'), rules));
  }
  if (latinWord.includes('n')) {
    candidates.add(transliterateAvroWord(latinWord.replace(/n/g, 'N'), rules));
  }
  if (latinWord.includes('t')) {
    candidates.add(transliterateAvroWord(latinWord.replace(/t/g, 'T'), rules));
  }
  candidates.add(latinWord);

  return Array.from(candidates).slice(0, 5);
}
