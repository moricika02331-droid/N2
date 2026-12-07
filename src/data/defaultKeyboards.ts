import {
  AvroRule,
  ClipboardItem,
  CombinationRule,
  KeyConfig,
  KeyboardProfile,
  KeyboardRow,
  KeyboardTheme,
} from '../types/keyboard';

export const WALLPAPER_PRESETS = [
  {
    id: 'dhaka_indigo',
    name: 'Dhaka Jamdani Indigo',
    url: '/src/assets/images/wallpaper_dhaka_indigo_1796578502744.jpg',
  },
  {
    id: 'emerald_mist',
    name: 'Delta Emerald Mist',
    url: '/src/assets/images/wallpaper_emerald_mist_1796578503611.jpg',
  },
];

export const GRADIENT_PRESETS = [
  { id: 'slate_night', name: 'Midnight Slate', css: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)' },
  { id: 'bengal_dusk', name: 'Bengal Dusk', css: 'linear-gradient(135deg, #1a1025 0%, #3b1c4a 55%, #111827 100%)' },
  { id: 'padma_teal', name: 'Padma Teal', css: 'linear-gradient(135deg, #042f2e 0%, #0f766e 50%, #083344 100%)' },
  { id: 'porcelain_day', name: 'Porcelain Day', css: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)' },
  { id: 'crimson_amber', name: 'Terracotta Dawn', css: 'linear-gradient(135deg, #2b0f12 0%, #7c2d12 55%, #1c1917 100%)' },
];

export const BANGLA_FONTS = [
  { id: 'Hind Siliguri', label: 'Hind Siliguri (Modern Sans)', stack: "'Hind Siliguri', sans-serif" },
  { id: 'Noto Sans Bengali', label: 'Noto Sans Bengali (Standard)', stack: "'Noto Sans Bengali', sans-serif" },
  { id: 'Tiro Bangla', label: 'Tiro Bangla (Editorial Serif)', stack: "'Tiro Bangla', serif" },
  { id: 'Baloo Da 2', label: 'Baloo Da 2 (Rounded)', stack: "'Baloo Da 2', sans-serif" },
  { id: 'Mina', label: 'Mina (Clean Geometric)', stack: "'Mina', sans-serif" },
  { id: 'Atma', label: 'Atma (Handcrafted)', stack: "'Atma', cursive" },
  { id: 'Galada', label: 'Galada (Calligraphic)', stack: "'Galada', cursive" },
];

export const DEFAULT_AVRO_RULES: AvroRule[] = [
  { id: 'av-1', pattern: 'o', bangla: 'অ / ো', description: 'অ at word start, ও-কার / silent inside', enabled: true, category: 'vowel' },
  { id: 'av-2', pattern: 'a', bangla: 'আ / া', description: 'আ at start or া-কার after consonant', enabled: true, category: 'vowel' },
  { id: 'av-3', pattern: 'i', bangla: 'ই / ি', description: 'ই or ি-কার', enabled: true, category: 'vowel' },
  { id: 'av-4', pattern: 'I', bangla: 'ঈ / ী', description: 'ঈ or ী-কার', enabled: true, category: 'vowel' },
  { id: 'av-5', pattern: 'u', bangla: 'উ / ু', description: 'উ or ু-কার', enabled: true, category: 'vowel' },
  { id: 'av-6', pattern: 'U', bangla: 'ঊ / ূ', description: 'ঊ or ূ-কার', enabled: true, category: 'vowel' },
  { id: 'av-7', pattern: 'rri', bangla: 'ঋ / ৃ', description: 'ঋ or ৃ-কার', enabled: true, category: 'vowel' },
  { id: 'av-8', pattern: 'e', bangla: 'এ / ে', description: 'এ or ে-কার', enabled: true, category: 'vowel' },
  { id: 'av-9', pattern: 'OI', bangla: 'ঐ / ৈ', description: 'ঐ or ৈ-কার', enabled: true, category: 'vowel' },
  { id: 'av-10', pattern: 'O', bangla: 'ও / ো', description: 'ও or ো-কার', enabled: true, category: 'vowel' },
  { id: 'av-11', pattern: 'OU', bangla: 'ঔ / ৌ', description: 'ঔ or ৌ-কার', enabled: true, category: 'vowel' },
  { id: 'av-12', pattern: 'k', bangla: 'ক', description: 'ক consonant', enabled: true, category: 'consonant' },
  { id: 'av-13', pattern: 'kh', bangla: 'খ', description: 'খ consonant', enabled: true, category: 'consonant' },
  { id: 'av-14', pattern: 'g', bangla: 'গ', description: 'গ consonant', enabled: true, category: 'consonant' },
  { id: 'av-15', pattern: 'gh', bangla: 'ঘ', description: 'ঘ consonant', enabled: true, category: 'consonant' },
  { id: 'av-16', pattern: 'Ng', bangla: 'ঙ', description: 'ঙ consonant', enabled: true, category: 'consonant' },
  { id: 'av-17', pattern: 'c / ch', bangla: 'চ', description: 'চ consonant', enabled: true, category: 'consonant' },
  { id: 'av-18', pattern: 'chh', bangla: 'ছ', description: 'ছ consonant', enabled: true, category: 'consonant' },
  { id: 'av-19', pattern: 'j', bangla: 'জ', description: 'জ consonant', enabled: true, category: 'consonant' },
  { id: 'av-20', pattern: 'jh', bangla: 'ঝ', description: 'ঝ consonant', enabled: true, category: 'consonant' },
  { id: 'av-21', pattern: 'NG', bangla: 'ঞ', description: 'ঞ consonant', enabled: true, category: 'consonant' },
  { id: 'av-22', pattern: 'T', bangla: 'ট', description: 'ট retroflex', enabled: true, category: 'consonant' },
  { id: 'av-23', pattern: 'Th', bangla: 'ঠ', description: 'ঠ retroflex', enabled: true, category: 'consonant' },
  { id: 'av-24', pattern: 'D', bangla: 'ড', description: 'ড retroflex', enabled: true, category: 'consonant' },
  { id: 'av-25', pattern: 'Dh', bangla: 'ঢ', description: 'ঢ retroflex', enabled: true, category: 'consonant' },
  { id: 'av-26', pattern: 'N', bangla: 'ণ', description: 'ণ retroflex nasal', enabled: true, category: 'consonant' },
  { id: 'av-27', pattern: 't', bangla: 'ত', description: 'ত dental', enabled: true, category: 'consonant' },
  { id: 'av-28', pattern: 'th', bangla: 'থ', description: 'থ dental', enabled: true, category: 'consonant' },
  { id: 'av-29', pattern: 'd', bangla: 'দ', description: 'দ dental', enabled: true, category: 'consonant' },
  { id: 'av-30', pattern: 'dh', bangla: 'ধ', description: 'ধ dental', enabled: true, category: 'consonant' },
  { id: 'av-31', pattern: 'n', bangla: 'ন', description: 'ন dental nasal', enabled: true, category: 'consonant' },
  { id: 'av-32', pattern: 'p', bangla: 'প', description: 'প labial', enabled: true, category: 'consonant' },
  { id: 'av-33', pattern: 'ph / f', bangla: 'ফ', description: 'ফ labial', enabled: true, category: 'consonant' },
  { id: 'av-34', pattern: 'b', bangla: 'ব', description: 'ব labial', enabled: true, category: 'consonant' },
  { id: 'av-35', pattern: 'bh / v', bangla: 'ভ', description: 'ভ labial', enabled: true, category: 'consonant' },
  { id: 'av-36', pattern: 'm', bangla: 'ম', description: 'ম labial nasal', enabled: true, category: 'consonant' },
  { id: 'av-37', pattern: 'z', bangla: 'য', description: 'য consonant', enabled: true, category: 'consonant' },
  { id: 'av-38', pattern: 'r', bangla: 'র', description: 'র consonant', enabled: true, category: 'consonant' },
  { id: 'av-39', pattern: 'l', bangla: 'ল', description: 'ল consonant', enabled: true, category: 'consonant' },
  { id: 'av-40', pattern: 'sh / S', bangla: 'শ', description: 'শ palatal sibilant', enabled: true, category: 'consonant' },
  { id: 'av-41', pattern: 'Sh', bangla: 'ষ', description: 'ষ retroflex sibilant', enabled: true, category: 'consonant' },
  { id: 'av-42', pattern: 's', bangla: 'স', description: 'স dental sibilant', enabled: true, category: 'consonant' },
  { id: 'av-43', pattern: 'h', bangla: 'হ', description: 'হ glottal', enabled: true, category: 'consonant' },
  { id: 'av-44', pattern: 'R', bangla: 'ড়', description: 'ড় flapped', enabled: true, category: 'consonant' },
  { id: 'av-45', pattern: 'Rh', bangla: 'ঢ়', description: 'ঢ় flapped aspirated', enabled: true, category: 'consonant' },
  { id: 'av-46', pattern: 'y', bangla: 'য়', description: 'য় semivowel', enabled: true, category: 'consonant' },
  { id: 'av-47', pattern: 'ng', bangla: 'ং', description: 'ং অনুস্বার', enabled: true, category: 'conjunct' },
  { id: 'av-48', pattern: '^', bangla: 'ঁ', description: 'ঁ চন্দ্রবিন্দু', enabled: true, category: 'conjunct' },
  { id: 'av-49', pattern: ':', bangla: 'ঃ', description: 'ঃ বিসর্গ', enabled: true, category: 'conjunct' },
  { id: 'av-50', pattern: 'kSh', bangla: 'ক্ষ', description: 'ক্ষ যুক্তাক্ষর', enabled: true, category: 'conjunct' },
  { id: 'av-51', pattern: 'w', bangla: 'ও', description: 'Custom shortcut: w → ও', enabled: true, category: 'custom' },
  { id: 'av-52', pattern: 'x', bangla: 'ক্স', description: 'Custom shortcut: x → ক্স', enabled: true, category: 'custom' },
];

export const DEFAULT_COMBINATION_RULES: CombinationRule[] = [
  { id: 'cb-1', sequence: 'ক+্+ষ', output: 'ক্ষ', description: 'ক + হসন্ত + ষ → ক্ষ', enabled: true },
  { id: 'cb-2', sequence: 'জ+্+ঞ', output: 'জ্ঞ', description: 'জ + হসন্ত + ঞ → জ্ঞ', enabled: true },
  { id: 'cb-3', sequence: 'ত+্+র', output: 'ত্র', description: 'ত + হসন্ত + র → ত্র', enabled: true },
  { id: 'cb-4', sequence: 'শ+্+র', output: 'শ্র', description: 'শ + হসন্ত + র → শ্র', enabled: true },
  { id: 'cb-5', sequence: 'অ+া', output: 'আ', description: 'অ + া → আ', enabled: true },
  { id: 'cb-6', sequence: 'ে+া', output: 'ো', description: 'ে + া → ো', enabled: true },
  { id: 'cb-7', sequence: 'ে+ৌ', output: 'ৌ', description: 'ে + ৗ → ৌ', enabled: true },
  { id: 'cb-8', sequence: ';bd', output: 'বাংলাদেশ', description: 'Quick expansion: ;bd → বাংলাদেশ', enabled: true },
  { id: 'cb-9', sequence: ';sl', output: 'আসসালামু আলাইকুম', description: 'Quick greeting: ;sl → আসসালামু আলাইকুম', enabled: true },
  { id: 'cb-10', sequence: '...', output: '…', description: 'Three dots → Ellipsis', enabled: true },
];

export const DEFAULT_THEME: KeyboardTheme = {
  rowHeight: 48,
  horizontalGap: 5,
  verticalGap: 6,
  keyWidthScale: 1,
  keyHeightScale: 1,
  fontSize: 17,
  fontFamily: "'Hind Siliguri', sans-serif",
  keyBgColor: '#1e293b',
  keyBgOpacity: 0.88,
  keyTextColor: '#f8fafc',
  specialKeyBgColor: '#0f172a',
  specialKeyTextColor: '#94a3b8',
  keyRadius: 10,
  containerPadding: 10,
  wallpaperType: 'image',
  solidBgColor: '#0b1120',
  gradientBg: GRADIENT_PRESETS[0].css,
  imageBgUrl: WALLPAPER_PRESETS[0].url,
  videoBgUrl: '',
  liveCanvasPreset: 'aurora',
  bgBlur: 2,
  bgDim: 0.25,
  animation: 'pop',
  soundType: 'mechanical',
  soundVolume: 0.65,
  keySounds: {
    enter: { soundType: 'thock' },
    backspace: { soundType: 'soft_pop' },
    space: { soundType: 'thock' },
    shift: { soundType: 'click_crisp' },
    voice: { soundType: 'chime' },
    symbols: { soundType: 'waterdrop' },
    punctuation: { soundType: 'click_crisp' },
  },
  showTapHints: true,
  doubleTapWindowMs: 340,
  showWordSuggestions: true,
  vowelLessEnglish: true,
};

function k(
  id: string,
  label: string,
  output: string,
  opts: Partial<KeyConfig> = {}
): KeyConfig {
  return {
    id,
    label,
    output,
    type: 'char',
    widthWeight: 1,
    heightScale: 1,
    ...opts,
  };
}

export const CUSTOM_BANGLA_ROWS: KeyboardRow[] = [
  {
    id: 'row-num',
    keys: [
      k('n1', '১', '১', { doubleTapOutput: '1', tripleTapOutput: '!', bgColor: '#172554', textColor: '#bfdbfe' }),
      k('n2', '২', '২', { doubleTapOutput: '2', tripleTapOutput: '@' }),
      k('n3', '৩', '৩', { doubleTapOutput: '3', tripleTapOutput: '#' }),
      k('n4', '৪', '৪', { doubleTapOutput: '4', tripleTapOutput: '৳' }),
      k('n5', '৫', '৫', { doubleTapOutput: '5', tripleTapOutput: '%' }),
      k('n6', '৬', '৬', { doubleTapOutput: '6', tripleTapOutput: '^' }),
      k('n7', '৭', '৭', { doubleTapOutput: '7', tripleTapOutput: '&' }),
      k('n8', '৮', '৮', { doubleTapOutput: '8', tripleTapOutput: '*' }),
      k('n9', '৯', '৯', { doubleTapOutput: '9', tripleTapOutput: '(' }),
      k('n0', '০', '০', { doubleTapOutput: '0', tripleTapOutput: ')' }),
    ],
  },
  {
    id: 'row-1',
    keys: [
      k('r1-1', 'া', 'া', { shiftLabel: 'আ', shiftOutput: 'আ', doubleTapOutput: 'আ', tripleTapOutput: 'অ', bgColor: '#134e4a', textColor: '#99f6e4' }),
      k('r1-2', 'ি', 'ি', { shiftLabel: 'ই', shiftOutput: 'ই', doubleTapOutput: 'ই', tripleTapOutput: 'ঈ', bgColor: '#134e4a', textColor: '#99f6e4' }),
      k('r1-3', 'ী', 'ী', { shiftLabel: 'ঈ', shiftOutput: 'ঈ', doubleTapOutput: 'ঈ', tripleTapOutput: 'ৃ', bgColor: '#134e4a', textColor: '#99f6e4' }),
      k('r1-4', 'ু', 'ু', { shiftLabel: 'উ', shiftOutput: 'উ', doubleTapOutput: 'উ', tripleTapOutput: 'ঊ', bgColor: '#134e4a', textColor: '#99f6e4' }),
      k('r1-5', 'ে', 'ে', { shiftLabel: 'এ', shiftOutput: 'এ', doubleTapOutput: 'এ', tripleTapOutput: 'ঐ', bgColor: '#134e4a', textColor: '#99f6e4' }),
      k('r1-6', 'ো', 'ো', { shiftLabel: 'ও', shiftOutput: 'ও', doubleTapOutput: 'ও', tripleTapOutput: 'ঔ', bgColor: '#134e4a', textColor: '#99f6e4' }),
      k('r1-7', '্', '্', { shiftLabel: 'ঁ', shiftOutput: 'ঁ', doubleTapOutput: 'ং', tripleTapOutput: 'ঃ', bgColor: '#3b0764', textColor: '#e9d5ff' }),
      k('r1-8', 'র', 'র', { shiftLabel: 'ড়', shiftOutput: 'ড়', doubleTapOutput: 'ড়', tripleTapOutput: 'ঢ়' }),
      k('r1-9', 'ন', 'ন', { shiftLabel: 'ণ', shiftOutput: 'ণ', doubleTapOutput: 'ণ', tripleTapOutput: 'ঞ' }),
      k('r1-10', 'ম', 'ম', { shiftLabel: 'ঙ', shiftOutput: 'ঙ', doubleTapOutput: 'ং', tripleTapOutput: 'ঙ' }),
    ],
  },
  {
    id: 'row-2',
    keys: [
      k('r2-1', 'ক', 'ক', { shiftLabel: 'খ', shiftOutput: 'খ', doubleTapOutput: 'খ', tripleTapOutput: 'ক্ষ' }),
      k('r2-2', 'গ', 'গ', { shiftLabel: 'ঘ', shiftOutput: 'ঘ', doubleTapOutput: 'ঘ', tripleTapOutput: 'জ্ঞ' }),
      k('r2-3', 'চ', 'চ', { shiftLabel: 'ছ', shiftOutput: 'ছ', doubleTapOutput: 'ছ', tripleTapOutput: 'চ্ছ' }),
      k('r2-4', 'জ', 'জ', { shiftLabel: 'ঝ', shiftOutput: 'ঝ', doubleTapOutput: 'ঝ', tripleTapOutput: 'জ্জ' }),
      k('r2-5', 'ট', 'ট', { shiftLabel: 'ঠ', shiftOutput: 'ঠ', doubleTapOutput: 'ঠ', tripleTapOutput: 'ট্ট' }),
      k('r2-6', 'ড', 'ড', { shiftLabel: 'ঢ', shiftOutput: 'ঢ', doubleTapOutput: 'ঢ', tripleTapOutput: 'ড্ড' }),
      k('r2-7', 'ত', 'ত', { shiftLabel: 'থ', shiftOutput: 'থ', doubleTapOutput: 'থ', tripleTapOutput: 'ত্র' }),
      k('r2-8', 'দ', 'দ', { shiftLabel: 'ধ', shiftOutput: 'ধ', doubleTapOutput: 'ধ', tripleTapOutput: 'দ্দ' }),
      k('r2-9', 'প', 'প', { shiftLabel: 'ফ', shiftOutput: 'ফ', doubleTapOutput: 'ফ', tripleTapOutput: 'প্র' }),
      k('r2-10', 'ব', 'ব', { shiftLabel: 'ভ', shiftOutput: 'ভ', doubleTapOutput: 'ভ', tripleTapOutput: 'ব্ব' }),
    ],
  },
  {
    id: 'row-3',
    keys: [
      k('r3-shift', '⇧', '', { type: 'shift', widthWeight: 1.35, bgColor: '#334155', textColor: '#e2e8f0' }),
      k('r3-1', 'য', 'য', { shiftLabel: 'য়', shiftOutput: 'য়', doubleTapOutput: 'য়', tripleTapOutput: '্য' }),
      k('r3-2', 'ল', 'ল', { shiftLabel: '্ল', shiftOutput: '্ল', doubleTapOutput: 'ল্ল' }),
      k('r3-3', 'শ', 'শ', { shiftLabel: 'ষ', shiftOutput: 'ষ', doubleTapOutput: 'ষ', tripleTapOutput: 'শ্র' }),
      k('r3-4', 'স', 'স', { shiftLabel: 'হ', shiftOutput: 'হ', doubleTapOutput: 'হ', tripleTapOutput: 'স্ত' }),
      k('r3-5', 'হ', 'হ', { shiftLabel: 'ঃ', shiftOutput: 'ঃ', doubleTapOutput: 'হ্ম' }),
      k('r3-6', 'অ', 'অ', { shiftLabel: 'আ', shiftOutput: 'আ', doubleTapOutput: 'আ', tripleTapOutput: 'ঋ' }),
      k('r3-7', '।', '।', { shiftLabel: ',', shiftOutput: ',', doubleTapOutput: '॥', tripleTapOutput: '!' }),
      k('r3-bk', '⌫', '', { type: 'backspace', widthWeight: 1.45, bgColor: '#7f1d1d', textColor: '#fecaca' }),
    ],
  },
  {
    id: 'row-4',
    keys: [
      k('r4-sym', '?১২৩', '', { type: 'mode_symbols', widthWeight: 1.3 }),
      k('r4-num', '১২৩', '', { type: 'mode_numpad', widthWeight: 1.1 }),
      k('r4-comma', ',', ',', { shiftLabel: ';', shiftOutput: ';', doubleTapOutput: '—', widthWeight: 0.9 }),
      k('r4-space', 'বর্ণমালা বাংলা', ' ', { type: 'space', widthWeight: 4.1 }),
      k('r4-voice', '🎙', '', { type: 'mode_voice', widthWeight: 1.0, bgColor: '#065f46', textColor: '#a7f3d0' }),
      k('r4-enter', '↵', '\n', { type: 'enter', widthWeight: 1.5, bgColor: '#1d4ed8', textColor: '#ffffff' }),
    ],
  },
];

export const AVRO_PHONETIC_ROWS: KeyboardRow[] = [
  {
    id: 'av-row-1',
    keys: [
      k('av-q', 'q', 'q', { shiftLabel: 'Q', shiftOutput: 'Q', doubleTapOutput: 'ক্ব' }),
      k('av-w', 'w', 'w', { shiftLabel: 'W', shiftOutput: 'W', doubleTapOutput: 'ও' }),
      k('av-e', 'e', 'e', { shiftLabel: 'E', shiftOutput: 'E', longPressOutput: 'এ' }),
      k('av-r', 'r', 'r', { shiftLabel: 'R', shiftOutput: 'R', longPressOutput: 'র' }),
      k('av-t', 't', 't', { shiftLabel: 'T', shiftOutput: 'T', longPressOutput: 'ত/ট' }),
      k('av-y', 'y', 'y', { shiftLabel: 'Y', shiftOutput: 'Y', longPressOutput: 'য়' }),
      k('av-u', 'u', 'u', { shiftLabel: 'U', shiftOutput: 'U', longPressOutput: 'উ/ঊ' }),
      k('av-i', 'i', 'i', { shiftLabel: 'I', shiftOutput: 'I', longPressOutput: 'ই/ঈ' }),
      k('av-o', 'o', 'o', { shiftLabel: 'O', shiftOutput: 'O', longPressOutput: 'অ/ও' }),
      k('av-p', 'p', 'p', { shiftLabel: 'P', shiftOutput: 'P', longPressOutput: 'প' }),
    ],
  },
  {
    id: 'av-row-2',
    keys: [
      k('av-a', 'a', 'a', { shiftLabel: 'A', shiftOutput: 'A', longPressOutput: 'আ' }),
      k('av-s', 's', 's', { shiftLabel: 'S', shiftOutput: 'S', longPressOutput: 'স/শ' }),
      k('av-d', 'd', 'd', { shiftLabel: 'D', shiftOutput: 'D', longPressOutput: 'দ/ড' }),
      k('av-f', 'f', 'f', { shiftLabel: 'F', shiftOutput: 'F', longPressOutput: 'ফ' }),
      k('av-g', 'g', 'g', { shiftLabel: 'G', shiftOutput: 'G', longPressOutput: 'গ' }),
      k('av-h', 'h', 'h', { shiftLabel: 'H', shiftOutput: 'H', longPressOutput: 'হ' }),
      k('av-j', 'j', 'j', { shiftLabel: 'J', shiftOutput: 'J', longPressOutput: 'জ' }),
      k('av-k', 'k', 'k', { shiftLabel: 'K', shiftOutput: 'K', longPressOutput: 'ক' }),
      k('av-l', 'l', 'l', { shiftLabel: 'L', shiftOutput: 'L', longPressOutput: 'ল' }),
    ],
  },
  {
    id: 'av-row-3',
    keys: [
      k('av-shift', '⇧', '', { type: 'shift', widthWeight: 1.4 }),
      k('av-z', 'z', 'z', { shiftLabel: 'Z', shiftOutput: 'Z', longPressOutput: 'য' }),
      k('av-x', 'x', 'x', { shiftLabel: 'X', shiftOutput: 'X', longPressOutput: 'ক্স' }),
      k('av-c', 'c', 'c', { shiftLabel: 'C', shiftOutput: 'C', longPressOutput: 'চ' }),
      k('av-v', 'v', 'v', { shiftLabel: 'V', shiftOutput: 'V', longPressOutput: 'ভ' }),
      k('av-b', 'b', 'b', { shiftLabel: 'B', shiftOutput: 'B', longPressOutput: 'ব' }),
      k('av-n', 'n', 'n', { shiftLabel: 'N', shiftOutput: 'N', longPressOutput: 'ন/ণ' }),
      k('av-m', 'm', 'm', { shiftLabel: 'M', shiftOutput: 'M', longPressOutput: 'ম' }),
      k('av-bk', '⌫', '', { type: 'backspace', widthWeight: 1.4 }),
    ],
  },
  {
    id: 'av-row-4',
    keys: [
      k('av-sym', '?১২৩', '', { type: 'mode_symbols', widthWeight: 1.3 }),
      k('av-sw', '🌐', '', { type: 'switch_keyboard', widthWeight: 1.0 }),
      k('av-comma', ',', ',', { shiftLabel: '^', shiftOutput: '^', doubleTapOutput: '।' }),
      k('av-space', 'অভ্র ফোনেটিক', ' ', { type: 'space', widthWeight: 4.0 }),
      k('av-dot', '.', '.', { shiftLabel: ':', shiftOutput: ':', doubleTapOutput: '।' }),
      k('av-enter', '↵', '\n', { type: 'enter', widthWeight: 1.5, bgColor: '#0f766e', textColor: '#ffffff' }),
    ],
  },
];

export const ENGLISH_QWERTY_ROWS: KeyboardRow[] = [
  {
    id: 'en-row-1',
    keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'].map((ch) =>
      k(`en-${ch}`, ch, ch, {
        shiftLabel: ch.toUpperCase(),
        shiftOutput: ch.toUpperCase(),
        doubleTapOutput: ch === 'e' ? 'é' : ch === 'a' ? 'á' : undefined,
      })
    ),
  },
  {
    id: 'en-row-2',
    keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'].map((ch) =>
      k(`en-${ch}`, ch, ch, {
        shiftLabel: ch.toUpperCase(),
        shiftOutput: ch.toUpperCase(),
      })
    ),
  },
  {
    id: 'en-row-3',
    keys: [
      k('en-shift', '⇧', '', { type: 'shift', widthWeight: 1.4 }),
      ...['z', 'x', 'c', 'v', 'b', 'n', 'm'].map((ch) =>
        k(`en-${ch}`, ch, ch, {
          shiftLabel: ch.toUpperCase(),
          shiftOutput: ch.toUpperCase(),
        })
      ),
      k('en-bk', '⌫', '', { type: 'backspace', widthWeight: 1.4 }),
    ],
  },
  {
    id: 'en-row-4',
    keys: [
      k('en-sym', '?123', '', { type: 'mode_symbols', widthWeight: 1.3 }),
      k('en-sw', '🌐', '', { type: 'switch_keyboard', widthWeight: 1.0 }),
      k('en-comma', ',', ',', { shiftLabel: '<', shiftOutput: '<' }),
      k('en-space', 'English (US)', ' ', { type: 'space', widthWeight: 4.0 }),
      k('en-dot', '.', '.', { shiftLabel: '>', shiftOutput: '>', doubleTapOutput: '. ' }),
      k('en-enter', '↵', '\n', { type: 'enter', widthWeight: 1.5, bgColor: '#2563eb', textColor: '#ffffff' }),
    ],
  },
];

export const DEFAULT_PROFILES: KeyboardProfile[] = [
  {
    id: 'profile-custom-bn',
    name: 'আমার কাস্টম বাংলা',
    subtitle: 'Per-key color + Double/Triple tap enabled',
    mode: 'custom_bangla',
    rows: CUSTOM_BANGLA_ROWS,
    theme: DEFAULT_THEME,
    avroRules: DEFAULT_AVRO_RULES,
    combinationRules: DEFAULT_COMBINATION_RULES,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'profile-avro',
    name: 'অভ্র ফোনেটিক (Avro)',
    subtitle: 'Customizable phonetic key-map engine',
    mode: 'avro_phonetic',
    rows: AVRO_PHONETIC_ROWS,
    theme: {
      ...DEFAULT_THEME,
      imageBgUrl: WALLPAPER_PRESETS[1].url,
      specialKeyBgColor: '#064e3b',
      specialKeyTextColor: '#a7f3d0',
      fontFamily: "'Noto Sans Bengali', sans-serif",
    },
    avroRules: DEFAULT_AVRO_RULES,
    combinationRules: DEFAULT_COMBINATION_RULES,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'profile-en',
    name: 'English QWERTY',
    subtitle: 'Clean minimal English + shortcut combos',
    mode: 'english_qwerty',
    rows: ENGLISH_QWERTY_ROWS,
    theme: {
      ...DEFAULT_THEME,
      wallpaperType: 'gradient',
      gradientBg: GRADIENT_PRESETS[0].css,
      keyBgColor: '#1e293b',
      keyTextColor: '#f8fafc',
      fontFamily: "'DM Sans', sans-serif",
    },
    avroRules: DEFAULT_AVRO_RULES,
    combinationRules: DEFAULT_COMBINATION_RULES,
    updatedAt: new Date().toISOString(),
  },
];

export const DEFAULT_CLIPBOARD_ITEMS: ClipboardItem[] = [
  {
    id: 'clip-1',
    text: 'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।',
    pinned: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'clip-2',
    text: 'ধন্যবাদ! আপনার বার্তাটি পেয়েছি।',
    pinned: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'clip-3',
    text: 'যোগাযোগের জন্য ইমেইল করুন।',
    pinned: false,
    createdAt: new Date().toISOString(),
  },
];

export const BANGLA_SYMBOLS = [
  '৳', '।', '॥', 'ঁ', 'ং', 'ঃ', '্', 'ৃ', 'ৄ', '৲',
  'ক্ষ', 'জ্ঞ', 'ত্র', 'শ্র', 'ন্ত', 'ন্দ', 'ঙ্গ', 'ক্ট', 'স্ত', 'ম্প',
  '!', '@', '#', '$', '%', '^', '&', '*', '(', ')',
  '-', '_', '=', '+', '[', ']', '{', '}', ';', ':',
  '"', "'", '<', '>', '/', '\\', '?', '~', '—', '…',
];

export const BANGLA_NUMPAD_KEYS = [
  { bn: '১', en: '1' },
  { bn: '২', en: '2' },
  { bn: '৩', en: '3' },
  { bn: '+', en: '+' },
  { bn: '৪', en: '4' },
  { bn: '৫', en: '5' },
  { bn: '৬', en: '6' },
  { bn: '-', en: '-' },
  { bn: '৭', en: '7' },
  { bn: '৮', en: '8' },
  { bn: '৯', en: '9' },
  { bn: '×', en: '*' },
  { bn: '৳', en: '.' },
  { bn: '০', en: '0' },
  { bn: '=', en: '=' },
  { bn: '÷', en: '/' },
];
