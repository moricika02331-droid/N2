export type KeyActionType =
  | 'char'
  | 'shift'
  | 'backspace'
  | 'enter'
  | 'space'
  | 'mode_symbols'
  | 'mode_numpad'
  | 'mode_clipboard'
  | 'mode_voice'
  | 'mode_edit'
  | 'switch_keyboard'
  | 'tab';

export interface KeyConfig {
  id: string;
  label: string;
  shiftLabel?: string;
  output: string;
  shiftOutput?: string;
  doubleTapOutput?: string;
  tripleTapOutput?: string;
  longPressOutput?: string;
  type: KeyActionType;
  widthWeight: number;
  heightScale: number;
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  radius?: number;
}

export interface KeyboardRow {
  id: string;
  keys: KeyConfig[];
}

export type AvroRuleCategory = 'vowel' | 'consonant' | 'conjunct' | 'custom';

export interface AvroRule {
  id: string;
  pattern: string;
  bangla: string;
  description: string;
  enabled: boolean;
  category: AvroRuleCategory;
}

export interface CombinationRule {
  id: string;
  sequence: string;
  output: string;
  description: string;
  enabled: boolean;
}

export type WallpaperType = 'solid' | 'gradient' | 'image' | 'video' | 'live_canvas';
export type LiveCanvasPreset = 'aurora' | 'stars' | 'waves' | 'rain' | 'embers';
export type KeyAnimationType = 'pop' | 'ripple' | 'bounce' | 'keycap3d' | 'none';
export type KeySoundType =
  | 'mechanical'
  | 'soft_pop'
  | 'typewriter'
  | 'waterdrop'
  | 'chime'
  | 'thock'
  | 'click_crisp'
  | 'custom'
  | 'none';

export type KeySoundCategory =
  | 'enter'
  | 'backspace'
  | 'space'
  | 'shift'
  | 'voice'
  | 'symbols'
  | 'punctuation';

export interface PerKeySoundSetting {
  soundType: KeySoundType | 'inherit';
  customSoundUrl?: string;
  customSoundName?: string;
}

export interface KeyboardTheme {
  rowHeight: number;
  horizontalGap: number;
  verticalGap: number;
  keyWidthScale: number;
  keyHeightScale: number;
  fontSize: number;
  fontFamily: string;
  customFontName?: string;
  customFontDataUrl?: string;
  keyBgColor: string;
  keyBgOpacity: number;
  keyTextColor: string;
  specialKeyBgColor: string;
  specialKeyTextColor: string;
  keyRadius: number;
  containerPadding: number;
  wallpaperType: WallpaperType;
  solidBgColor: string;
  gradientBg: string;
  imageBgUrl: string;
  videoBgUrl: string;
  liveCanvasPreset: LiveCanvasPreset;
  bgBlur: number;
  bgDim: number;
  animation: KeyAnimationType;
  soundType: KeySoundType;
  customSoundUrl?: string;
  customSoundName?: string;
  soundVolume: number;
  keySounds?: Partial<Record<KeySoundCategory, PerKeySoundSetting>>;
  showTapHints: boolean;
  doubleTapWindowMs: number;
  showWordSuggestions?: boolean;
  vowelLessEnglish?: boolean;
}

export type KeyboardModeType = 'custom_bangla' | 'avro_phonetic' | 'english_qwerty';

export interface KeyboardProfile {
  id: string;
  name: string;
  subtitle: string;
  mode: KeyboardModeType;
  rows: KeyboardRow[];
  theme: KeyboardTheme;
  avroRules: AvroRule[];
  combinationRules: CombinationRule[];
  updatedAt: string;
}

export interface ClipboardItem {
  id: string;
  text: string;
  pinned: boolean;
  createdAt: string;
}

export interface TypingStats {
  totalKeystrokes: number;
  doubleTapsTriggered: number;
  tripleTapsTriggered: number;
  avroConversions: number;
  comboRulesApplied: number;
  voiceDictations: number;
  sessionStartTime: number;
}

export type StudioTab = 'setup' | 'simulator' | 'designer' | 'rules' | 'theme' | 'dashboard';
export type KeyboardPanelMode = 'keys' | 'symbols' | 'numpad' | 'clipboard' | 'edit' | 'voice';
