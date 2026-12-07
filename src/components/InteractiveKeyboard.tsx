import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Clipboard as ClipboardIcon,
  Copy,
  Delete,
  Globe,
  Hash,
  Keyboard as KeyboardIcon,
  Mic,
  MicOff,
  Pin,
  Plus,
  Redo2,
  Scissors,
  Search,
  Sparkles,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { BANGLA_NUMPAD_KEYS, BANGLA_SYMBOLS } from '../data/defaultKeyboards';
import {
  ClipboardItem,
  KeyConfig,
  KeyboardPanelMode,
  KeyboardProfile,
  TypingStats,
} from '../types/keyboard';
import { getAvroCandidates, transliterateAvroWord } from '../utils/avroEngine';
import { findMatchingCombination } from '../utils/combinationEngine';
import { resolveKeySoundCategory, soundEngine } from '../utils/soundEngine';
import { getSmartSuggestions, WordSuggestion } from '../utils/wordSuggestionEngine';
import { LiveWallpaperCanvas } from './LiveWallpaperCanvas';

interface InteractiveKeyboardProps {
  profile: KeyboardProfile;
  allProfiles: KeyboardProfile[];
  onSwitchProfile: (profileId: string) => void;
  text: string;
  onTextChange: (newText: string) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  clipboardItems: ClipboardItem[];
  onAddClipboardItem: (text: string) => void;
  onTogglePinClipboard: (id: string) => void;
  onDeleteClipboardItem: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onRecordStat: (stat: Partial<Record<keyof TypingStats, number>>) => void;
  onLastRuleNotice?: (msg: string) => void;
  customBanglaWords?: string[];
  customEnglishWords?: string[];
  onLearnWord?: (word: string, lang: 'bn' | 'en') => void;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return hex;
}

export const InteractiveKeyboard: React.FC<InteractiveKeyboardProps> = ({
  profile,
  allProfiles,
  onSwitchProfile,
  text,
  onTextChange,
  textareaRef,
  clipboardItems,
  onAddClipboardItem,
  onTogglePinClipboard,
  onDeleteClipboardItem,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onRecordStat,
  onLastRuleNotice,
  customBanglaWords = [],
  customEnglishWords = [],
  onLearnWord,
}) => {
  const [panelMode, setPanelMode] = useState<KeyboardPanelMode>('keys');
  const [shifted, setShifted] = useState(false);
  const [avroBuffer, setAvroBuffer] = useState('');
  const [numpadBangla, setNumpadBangla] = useState(true);
  const [clipSearch, setClipSearch] = useState('');
  const [newClipDraft, setNewClipDraft] = useState('');
  const [selectionMode, setSelectionMode] = useState(false);
  const [tapBadge, setTapBadge] = useState<{ keyId: string; text: string } | null>(null);
  const [rippleKeyId, setRippleKeyId] = useState<string | null>(null);

  // Voice recognition state
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'bn-BD' | 'bn-IN' | 'en-US'>('bn-BD');
  const [voiceInterim, setVoiceInterim] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<unknown>(null);

  // Double / Triple tap tracking
  const tapStateRef = useRef<{
    keyId: string | null;
    lastTime: number;
    count: number;
    insertedLen: number;
  }>({
    keyId: null,
    lastTime: 0,
    count: 0,
    insertedLen: 0,
  });

  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);

  const theme = profile.theme;

  // Reset Avro buffer when switching away from Avro profile
  useEffect(() => {
    setAvroBuffer('');
  }, [profile.id]);

  // Helper to get current selection bounds safely
  const getSelection = () => {
    const el = textareaRef.current;
    if (!el) return { start: text.length, end: text.length };
    return {
      start: el.selectionStart ?? text.length,
      end: el.selectionEnd ?? text.length,
    };
  };

  const setCursorPos = (pos: number, selectEnd?: number) => {
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(pos, selectEnd ?? pos);
      }
    });
  };

  const applyCombinationRules = (updatedText: string, cursorPos: number): { text: string; cursor: number } => {
    const before = updatedText.slice(0, cursorPos);
    const after = updatedText.slice(cursorPos);
    const match = findMatchingCombination(before, profile.combinationRules);
    if (!match) return { text: updatedText, cursor: cursorPos };

    const nextBefore = before.slice(0, before.length - match.matchedLength) + match.replacement;
    onRecordStat({ comboRulesApplied: 1 });
    onLastRuleNotice?.(`Rule applied: ${match.rule.sequence} → ${match.replacement}`);
    return {
      text: nextBefore + after,
      cursor: nextBefore.length,
    };
  };

  const insertStringAtCursor = (str: string, checkCombos = true) => {
    const { start, end } = getSelection();
    const rawNext = text.slice(0, start) + str + text.slice(end);
    const rawCursor = start + str.length;
    if (checkCombos) {
      const resolved = applyCombinationRules(rawNext, rawCursor);
      onTextChange(resolved.text);
      setCursorPos(resolved.cursor);
    } else {
      onTextChange(rawNext);
      setCursorPos(rawCursor);
    }
  };

  const replacePreviousChars = (countToDelete: number, replacement: string) => {
    const { start, end } = getSelection();
    const delStart = Math.max(0, start - countToDelete);
    const rawNext = text.slice(0, delStart) + replacement + text.slice(end);
    const rawCursor = delStart + replacement.length;
    const resolved = applyCombinationRules(rawNext, rawCursor);
    onTextChange(resolved.text);
    setCursorPos(resolved.cursor);
  };

  const commitAvroBuffer = (chosenCandidate?: string, trailingChar = '') => {
    if (!avroBuffer) {
      if (trailingChar) insertStringAtCursor(trailingChar);
      return;
    }
    const bangla = chosenCandidate ?? transliterateAvroWord(avroBuffer, profile.avroRules);
    insertStringAtCursor(bangla + trailingChar);
    setAvroBuffer('');
    onRecordStat({ avroConversions: 1 });
  };

  const handleKeyTrigger = (key: KeyConfig, forceLongPress = false) => {
    const isSpecial = key.type !== 'char';
    const soundCat = resolveKeySoundCategory(key, shifted);
    soundEngine.playForKey(theme, soundCat, isSpecial);
    onRecordStat({ totalKeystrokes: 1 });

    setRippleKeyId(key.id);
    window.setTimeout(() => setRippleKeyId((prev) => (prev === key.id ? null : prev)), 200);

    if (key.type === 'shift') {
      setShifted((s) => !s);
      tapStateRef.current.keyId = null;
      return;
    }

    if (key.type === 'mode_symbols') {
      commitAvroBuffer();
      setPanelMode((m) => (m === 'symbols' ? 'keys' : 'symbols'));
      return;
    }

    if (key.type === 'mode_numpad') {
      commitAvroBuffer();
      setPanelMode((m) => (m === 'numpad' ? 'keys' : 'numpad'));
      return;
    }

    if (key.type === 'mode_clipboard') {
      commitAvroBuffer();
      setPanelMode((m) => (m === 'clipboard' ? 'keys' : 'clipboard'));
      return;
    }

    if (key.type === 'mode_voice') {
      commitAvroBuffer();
      setPanelMode('voice');
      return;
    }

    if (key.type === 'mode_edit') {
      commitAvroBuffer();
      setPanelMode((m) => (m === 'edit' ? 'keys' : 'edit'));
      return;
    }

    if (key.type === 'switch_keyboard') {
      commitAvroBuffer();
      const idx = allProfiles.findIndex((p) => p.id === profile.id);
      const next = allProfiles[(idx + 1) % allProfiles.length];
      if (next) onSwitchProfile(next.id);
      return;
    }

    if (key.type === 'backspace') {
      if (profile.mode === 'avro_phonetic' && avroBuffer.length > 0) {
        setAvroBuffer((b) => b.slice(0, -1));
        return;
      }
      const { start, end } = getSelection();
      if (start !== end) {
        const next = text.slice(0, start) + text.slice(end);
        onTextChange(next);
        setCursorPos(start);
      } else if (start > 0) {
        const next = text.slice(0, start - 1) + text.slice(start);
        onTextChange(next);
        setCursorPos(start - 1);
      }
      tapStateRef.current.keyId = null;
      return;
    }

    if (key.type === 'space') {
      if (profile.mode === 'avro_phonetic' && avroBuffer.length > 0) {
        commitAvroBuffer(undefined, ' ');
      } else {
        insertStringAtCursor(' ');
      }
      tapStateRef.current.keyId = null;
      return;
    }

    if (key.type === 'enter') {
      if (profile.mode === 'avro_phonetic' && avroBuffer.length > 0) {
        commitAvroBuffer(undefined, '\n');
      } else {
        insertStringAtCursor('\n', false);
      }
      tapStateRef.current.keyId = null;
      return;
    }

    if (key.type === 'tab') {
      insertStringAtCursor('  ', false);
      return;
    }

    // Regular character key
    if (forceLongPress && key.longPressOutput) {
      if (profile.mode === 'avro_phonetic' && avroBuffer.length > 0) {
        commitAvroBuffer();
      }
      insertStringAtCursor(key.longPressOutput);
      setTapBadge({ keyId: key.id, text: `Hold: ${key.longPressOutput}` });
      window.setTimeout(() => setTapBadge(null), 700);
      return;
    }

    const baseOutput = shifted && key.shiftOutput ? key.shiftOutput : key.output;

    // Avro phonetic buffering for latin keys
    if (profile.mode === 'avro_phonetic' && /^[a-zA-Z^:]$/.test(baseOutput)) {
      // Allow double/triple tap override if explicitly defined on key (e.g. 'w' -> doubleTap 'ও')
      const now = Date.now();
      const prev = tapStateRef.current;
      if (
        prev.keyId === key.id &&
        now - prev.lastTime <= theme.doubleTapWindowMs &&
        (key.doubleTapOutput || key.tripleTapOutput)
      ) {
        const nextCount = prev.count + 1;
        if (nextCount === 2 && key.doubleTapOutput) {
          setAvroBuffer((b) => b.slice(0, -1));
          insertStringAtCursor(key.doubleTapOutput);
          tapStateRef.current = { keyId: key.id, lastTime: now, count: 2, insertedLen: key.doubleTapOutput.length };
          onRecordStat({ doubleTapsTriggered: 1 });
          setTapBadge({ keyId: key.id, text: `2x ${key.doubleTapOutput}` });
          window.setTimeout(() => setTapBadge(null), 650);
          return;
        }
      }
      tapStateRef.current = { keyId: key.id, lastTime: now, count: 1, insertedLen: 1 };
      setAvroBuffer((b) => b + baseOutput);
      if (shifted) setShifted(false);
      return;
    }

    // Standard / Custom Bangla Double & Triple tap state machine
    const now = Date.now();
    const prev = tapStateRef.current;
    const withinWindow = prev.keyId === key.id && now - prev.lastTime <= theme.doubleTapWindowMs;

    if (withinWindow) {
      const nextCount = prev.count + 1;
      if (nextCount === 2 && key.doubleTapOutput) {
        replacePreviousChars(prev.insertedLen, key.doubleTapOutput);
        tapStateRef.current = {
          keyId: key.id,
          lastTime: now,
          count: 2,
          insertedLen: key.doubleTapOutput.length,
        };
        onRecordStat({ doubleTapsTriggered: 1 });
        setTapBadge({ keyId: key.id, text: `2x ${key.doubleTapOutput}` });
        window.setTimeout(() => setTapBadge(null), 650);
        return;
      }
      if (nextCount === 3 && key.tripleTapOutput) {
        replacePreviousChars(prev.insertedLen, key.tripleTapOutput);
        tapStateRef.current = {
          keyId: key.id,
          lastTime: now,
          count: 3,
          insertedLen: key.tripleTapOutput.length,
        };
        onRecordStat({ tripleTapsTriggered: 1 });
        setTapBadge({ keyId: key.id, text: `3x ${key.tripleTapOutput}` });
        window.setTimeout(() => setTapBadge(null), 650);
        return;
      }
    }

    // Normal single tap
    insertStringAtCursor(baseOutput);
    tapStateRef.current = {
      keyId: key.id,
      lastTime: now,
      count: 1,
      insertedLen: baseOutput.length,
    };
    if (shifted) setShifted(false);
  };

  // Text Editing Toolbar Handlers
  const moveCursor = (delta: number) => {
    const { start, end } = getSelection();
    const anchor = selectionMode ? start : Math.max(0, Math.min(text.length, end + delta));
    const focus = Math.max(0, Math.min(text.length, end + delta));
    setCursorPos(Math.min(anchor, focus), Math.max(anchor, focus));
  };

  const moveLineVertical = (dir: -1 | 1) => {
    const { start } = getSelection();
    const lines = text.slice(0, start).split('\n');
    const curLine = lines.length - 1;
    const col = lines[curLine].length;
    const allLines = text.split('\n');
    const targetLine = Math.max(0, Math.min(allLines.length - 1, curLine + dir));
    let offset = 0;
    for (let i = 0; i < targetLine; i++) offset += allLines[i].length + 1;
    offset += Math.min(col, allLines[targetLine].length);
    setCursorPos(offset);
  };

  const handleCopy = async () => {
    const { start, end } = getSelection();
    const selected = start !== end ? text.slice(start, end) : text;
    if (!selected) return;
    onAddClipboardItem(selected);
    try {
      await navigator.clipboard.writeText(selected);
    } catch {
      // Fallback handled by internal clipboard
    }
    onLastRuleNotice?.('Copied to Bornomala Clipboard');
  };

  const handleCut = async () => {
    const { start, end } = getSelection();
    if (start === end) return;
    const selected = text.slice(start, end);
    onAddClipboardItem(selected);
    try {
      await navigator.clipboard.writeText(selected);
    } catch {
      // ignore
    }
    const next = text.slice(0, start) + text.slice(end);
    onTextChange(next);
    setCursorPos(start);
  };

  const handlePasteLatest = async () => {
    try {
      const sys = await navigator.clipboard.readText();
      if (sys) {
        insertStringAtCursor(sys, false);
        return;
      }
    } catch {
      // Fallback to internal clipboard item
    }
    if (clipboardItems.length > 0) {
      insertStringAtCursor(clipboardItems[0].text, false);
    }
  };

  const handleDeleteWord = () => {
    const { start, end } = getSelection();
    if (start !== end) {
      onTextChange(text.slice(0, start) + text.slice(end));
      setCursorPos(start);
      return;
    }
    const before = text.slice(0, start).replace(/\S+\s*$/, '');
    onTextChange(before + text.slice(end));
    setCursorPos(before.length);
  };

  // Voice Typing Handler
  const startVoice = () => {
    setVoiceError(null);
    const w = window as unknown as {
      SpeechRecognition?: new () => Record<string, unknown>;
      webkitSpeechRecognition?: new () => Record<string, unknown>;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError('এই ব্রাউজারে Speech Recognition সমর্থিত নয়। Chrome বা Edge ব্যবহার করুন।');
      return;
    }

    try {
      const rec = new SpeechRec() as {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
        onerror: ((e: { error: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      rec.lang = voiceLang;
      rec.continuous = true;
      rec.interimResults = true;

      rec.onresult = (event) => {
        let interim = '';
        let finalChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const transcript = res[0].transcript;
          if (res.isFinal) {
            finalChunk += transcript + ' ';
          } else {
            interim += transcript;
          }
        }
        setVoiceInterim(interim);
        if (finalChunk) {
          const formatted = finalChunk
            .replace(/দাঁড়ি/g, '।')
            .replace(/কমা/g, ',')
            .replace(/নতুন লাইন/g, '\n');
          insertStringAtCursor(formatted, false);
          onRecordStat({ voiceDictations: 1 });
        }
      };

      rec.onerror = (ev) => {
        setVoiceError(`Voice error: ${ev.error}`);
        setVoiceActive(false);
      };

      rec.onend = () => {
        setVoiceActive(false);
        setVoiceInterim('');
      };

      recognitionRef.current = rec;
      rec.start();
      setVoiceActive(true);
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'Unable to start microphone');
    }
  };

  const stopVoice = () => {
    const rec = recognitionRef.current as { stop?: () => void } | null;
    if (rec && rec.stop) {
      rec.stop();
    }
    setVoiceActive(false);
    setVoiceInterim('');
  };

  useEffect(() => {
    return () => {
      const rec = recognitionRef.current as { stop?: () => void } | null;
      if (rec && rec.stop) rec.stop();
    };
  }, []);

  const selectionBounds = getSelection();
  const textBeforeCursor = text.slice(0, selectionBounds.start);

  const smartSuggestionData =
    theme.showWordSuggestions !== false
      ? getSmartSuggestions({
          mode: profile.mode,
          textBeforeCursor,
          avroBuffer,
          avroRules: profile.avroRules,
          customBanglaWords,
          customEnglishWords,
          vowelLessEnglish: theme.vowelLessEnglish !== false,
        })
      : { suggestions: [], activeToken: '', isAvroToken: false };

  const handleApplySuggestion = (sugg: WordSuggestion) => {
    soundEngine.playForKey(theme, 'space', true);
    onLearnWord?.(sugg.word, sugg.lang);

    if (smartSuggestionData.isAvroToken) {
      setAvroBuffer('');
      insertStringAtCursor(sugg.word + ' ', false);
      if (sugg.lang === 'bn') onRecordStat({ avroConversions: 1 });
      return;
    }

    const token = smartSuggestionData.activeToken;
    if (token) {
      replacePreviousChars(token.length, sugg.word + ' ');
    } else {
      insertStringAtCursor(sugg.word + ' ', false);
    }
  };

  const avroCandidates = profile.mode === 'avro_phonetic' && avroBuffer ? getAvroCandidates(avroBuffer, profile.avroRules) : [];

  const filteredClips = clipboardItems.filter((c) =>
    c.text.toLowerCase().includes(clipSearch.toLowerCase())
  );

  const animClass =
    theme.animation === 'pop'
      ? 'anim-pop'
      : theme.animation === 'bounce'
      ? 'anim-bounce'
      : theme.animation === 'ripple'
      ? 'anim-ripple'
      : '';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-700 shadow-sm select-none">
      {/* Background Layer */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundColor: theme.wallpaperType === 'solid' ? theme.solidBgColor : '#0b1120',
          backgroundImage: theme.wallpaperType === 'gradient' ? theme.gradientBg : undefined,
        }}
      >
        {theme.wallpaperType === 'image' && theme.imageBgUrl && (
          <img
            src={theme.imageBgUrl}
            alt="Keyboard wallpaper"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{ filter: `blur(${theme.bgBlur}px)` }}
          />
        )}
        {theme.wallpaperType === 'video' && theme.videoBgUrl && (
          <video
            src={theme.videoBgUrl}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
            style={{ filter: `blur(${theme.bgBlur}px)` }}
          />
        )}
        {theme.wallpaperType === 'live_canvas' && (
          <div className="absolute inset-0" style={{ filter: `blur(${theme.bgBlur}px)` }}>
            <LiveWallpaperCanvas preset={theme.liveCanvasPreset} />
          </div>
        )}
        {/* Measured scrim */}
        <div
          className="absolute inset-0"
          style={{ backgroundColor: `rgba(0, 0, 0, ${theme.bgDim})` }}
        />
      </div>

      {/* Foreground Keyboard Container */}
      <div className="relative z-10" style={{ padding: `${theme.containerPadding}px` }}>
        {/* Top Utility Strip & Keyboard Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10">
          <div className="flex items-center gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => setPanelMode('keys')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                panelMode === 'keys'
                  ? 'bg-white/20 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              title="Keyboard Layout"
            >
              <KeyboardIcon className="w-3.5 h-3.5" />
              <span>Keys</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelMode('edit')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                panelMode === 'edit'
                  ? 'bg-white/20 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              title="Text Editing Tools"
            >
              <Type className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelMode('clipboard')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                panelMode === 'clipboard'
                  ? 'bg-white/20 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              title="Clipboard Manager"
            >
              <ClipboardIcon className="w-3.5 h-3.5" />
              <span>Clip</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelMode('numpad')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                panelMode === 'numpad'
                  ? 'bg-white/20 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              title="Numpad"
            >
              <Hash className="w-3.5 h-3.5" />
              <span>123</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelMode('symbols')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                panelMode === 'symbols'
                  ? 'bg-white/20 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              title="Bangla Symbols & Juktakkhor"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>যুক্ত/চিহ্ন</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelMode('voice')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                panelMode === 'voice' || voiceActive
                  ? 'bg-emerald-500/80 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              title="Bangla Voice Typing"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Voice</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Globe className="w-3.5 h-3.5 text-slate-300" />
            <select
              aria-label="Select Keyboard Layout"
              value={profile.id}
              onChange={(e) => onSwitchProfile(e.target.value)}
              className="bg-black/40 text-white text-xs font-medium rounded-lg px-2 py-1 border border-white/15 focus:outline-none focus:ring-1 focus:ring-teal-400"
            >
              {allProfiles.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Smart Bangla & English Word Suggestion Bar */}
        {panelMode === 'keys' && theme.showWordSuggestions !== false && (
          <div className="flex items-center gap-1.5 px-2 py-1.5 mb-2 rounded-lg bg-black/35 border border-white/10 min-h-[36px] overflow-x-auto">
            {profile.mode === 'avro_phonetic' && avroBuffer && (
              <span className="text-xs font-mono text-teal-300 px-1.5 py-0.5 rounded bg-teal-500/15 shrink-0">
                {avroBuffer}
              </span>
            )}
            {smartSuggestionData.suggestions.length > 0 ? (
              <div className="flex items-center gap-1.5">
                {smartSuggestionData.suggestions.map((sugg, idx) => (
                  <button
                    key={`${sugg.word}-${idx}`}
                    type="button"
                    onClick={() => handleApplySuggestion(sugg)}
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                      idx === 0
                        ? 'bg-teal-600 text-white font-semibold'
                        : 'bg-white/10 text-slate-100 hover:bg-white/20'
                    }`}
                    style={{ fontFamily: theme.fontFamily }}
                  >
                    {sugg.reason === 'skeleton' && smartSuggestionData.activeToken && (
                      <span className="text-[10px] font-mono opacity-75">
                        {smartSuggestionData.activeToken}→
                      </span>
                    )}
                    <span>{sugg.word}</span>
                  </button>
                ))}
              </div>
            ) : profile.mode === 'avro_phonetic' ? (
              <span className="text-xs text-slate-300">
                অভ্র + স্মার্ট সাজেশন সক্রিয় — লিখুন (যেমন: ami, fbls → fabulous)
              </span>
            ) : (
              <span className="text-xs text-slate-300">
                বাংলা ও English সাজেশন (যেমন: fbls → fabulous, ভালো)
              </span>
            )}
          </div>
        )}

        {/* Fallback Avro bar when suggestions are turned off */}
        {panelMode === 'keys' && theme.showWordSuggestions === false && profile.mode === 'avro_phonetic' && (
          <div className="flex items-center gap-2 px-2 py-1.5 mb-2 rounded-lg bg-black/35 border border-white/10 min-h-[36px] overflow-x-auto">
            {avroBuffer ? (
              <>
                <span className="text-xs font-mono text-teal-300 px-1.5 py-0.5 rounded bg-teal-500/15 shrink-0">
                  {avroBuffer}
                </span>
                <div className="flex items-center gap-1.5">
                  {avroCandidates.map((cand, i) => (
                    <button
                      key={`${cand}-${i}`}
                      type="button"
                      onClick={() => commitAvroBuffer(cand, ' ')}
                      className={`px-2.5 py-0.5 rounded text-sm transition-colors whitespace-nowrap shrink-0 ${
                        i === 0
                          ? 'bg-teal-600 text-white font-semibold'
                          : 'bg-white/10 text-slate-100 hover:bg-white/20'
                      }`}
                      style={{ fontFamily: theme.fontFamily }}
                    >
                      {cand}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <span className="text-xs text-slate-300">
                অভ্র ফোনেটিক সক্রিয় — ইংরেজিতে টাইপ করুন (যেমন: ami bangla likhi)
              </span>
            )}
          </div>
        )}

        {/* PANEL 1: MAIN KEYS */}
        {panelMode === 'keys' && (
          <div
            className="flex flex-col"
            style={{ gap: `${theme.verticalGap}px` }}
          >
            {profile.rows.map((row) => (
              <div
                key={row.id}
                className="flex items-stretch w-full"
                style={{ gap: `${theme.horizontalGap}px` }}
              >
                {row.keys.map((key) => {
                  const isSpecial = key.type !== 'char';
                  const bgBase =
                    key.bgColor ||
                    (isSpecial ? theme.specialKeyBgColor : theme.keyBgColor);
                  const txtColor =
                    key.textColor ||
                    (isSpecial ? theme.specialKeyTextColor : theme.keyTextColor);
                  const radius = key.radius ?? theme.keyRadius;
                  const heightPx = Math.round(
                    theme.rowHeight * theme.keyHeightScale * (key.heightScale || 1)
                  );
                  const displayLabel =
                    shifted && key.shiftLabel
                      ? key.shiftLabel
                      : key.type === 'shift' && shifted
                      ? '⬆'
                      : key.label;

                  const isRippling = rippleKeyId === key.id;
                  const badge = tapBadge?.keyId === key.id ? tapBadge.text : null;

                  return (
                    <button
                      key={key.id}
                      type="button"
                      onPointerDown={() => {
                        longPressTriggeredRef.current = false;
                        if (key.longPressOutput) {
                          longPressTimerRef.current = window.setTimeout(() => {
                            longPressTriggeredRef.current = true;
                            handleKeyTrigger(key, true);
                          }, 480);
                        }
                      }}
                      onPointerUp={() => {
                        if (longPressTimerRef.current) {
                          clearTimeout(longPressTimerRef.current);
                          longPressTimerRef.current = null;
                        }
                        if (!longPressTriggeredRef.current) {
                          handleKeyTrigger(key, false);
                        }
                      }}
                      onPointerLeave={() => {
                        if (longPressTimerRef.current) {
                          clearTimeout(longPressTimerRef.current);
                          longPressTimerRef.current = null;
                        }
                      }}
                      style={{
                        flexGrow: key.widthWeight * theme.keyWidthScale,
                        flexBasis: 0,
                        minWidth: 0,
                        height: `${heightPx}px`,
                        backgroundColor: hexToRgba(bgBase, theme.keyBgOpacity),
                        color: txtColor,
                        borderRadius: `${radius}px`,
                        fontFamily: theme.fontFamily,
                        fontSize: `${key.type === 'space' ? Math.max(12, theme.fontSize - 3) : theme.fontSize}px`,
                        boxShadow:
                          theme.animation === 'keycap3d'
                            ? '0 3px 0 rgba(0,0,0,0.45)'
                            : '0 1px 2px rgba(0,0,0,0.2)',
                        border: key.borderColor
                          ? `1px solid ${key.borderColor}`
                          : '1px solid rgba(255,255,255,0.08)',
                      }}
                      className={`relative flex flex-col items-center justify-center transition-transform duration-100 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${animClass} ${
                        isRippling ? 'ring-2 ring-teal-400/70' : ''
                      }`}
                    >
                      {badge && (
                        <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-slate-950 text-teal-300 text-[11px] font-medium whitespace-nowrap shadow-md border border-white/15 pointer-events-none z-20">
                          {badge}
                        </span>
                      )}
                      {theme.showTapHints && (key.doubleTapOutput || key.shiftLabel) && key.type === 'char' && (
                        <span className="absolute top-0.5 right-1 text-[9px] opacity-60 leading-none pointer-events-none">
                          {key.doubleTapOutput || key.shiftLabel}
                        </span>
                      )}
                      {theme.showTapHints && key.tripleTapOutput && key.type === 'char' && (
                        <span className="absolute bottom-0.5 right-1 text-[8px] opacity-45 leading-none pointer-events-none">
                          {key.tripleTapOutput}
                        </span>
                      )}
                      <span className="leading-none font-medium truncate max-w-full px-0.5">
                        {displayLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* PANEL 2: TEXT EDITING TOOLS */}
        {panelMode === 'edit' && (
          <div className="grid grid-cols-4 gap-2 py-1">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="flex items-center justify-center gap-1.5 h-11 rounded-lg bg-slate-800/85 text-slate-100 text-xs font-medium hover:bg-slate-700 disabled:opacity-40"
            >
              <Undo2 className="w-4 h-4" /> Undo
            </button>
            <button
              type="button"
              onClick={() => moveLineVertical(-1)}
              className="flex items-center justify-center h-11 rounded-lg bg-slate-800/85 text-slate-100 hover:bg-slate-700"
              title="Cursor Up"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              className="flex items-center justify-center gap-1.5 h-11 rounded-lg bg-slate-800/85 text-slate-100 text-xs font-medium hover:bg-slate-700 disabled:opacity-40"
            >
              <Redo2 className="w-4 h-4" /> Redo
            </button>
            <button
              type="button"
              onClick={() => setSelectionMode((s) => !s)}
              className={`flex items-center justify-center gap-1.5 h-11 rounded-lg text-xs font-medium ${
                selectionMode ? 'bg-teal-600 text-white' : 'bg-slate-800/85 text-slate-100 hover:bg-slate-700'
              }`}
            >
              <Check className="w-3.5 h-3.5" /> Select
            </button>

            <button
              type="button"
              onClick={() => moveCursor(-1)}
              className="flex items-center justify-center h-11 rounded-lg bg-slate-800/85 text-slate-100 hover:bg-slate-700"
              title="Cursor Left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => moveLineVertical(1)}
              className="flex items-center justify-center h-11 rounded-lg bg-slate-800/85 text-slate-100 hover:bg-slate-700"
              title="Cursor Down"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => moveCursor(1)}
              className="flex items-center justify-center h-11 rounded-lg bg-slate-800/85 text-slate-100 hover:bg-slate-700"
              title="Cursor Right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursorPos(0, text.length)}
              className="flex items-center justify-center h-11 rounded-lg bg-slate-800/85 text-slate-100 text-xs font-medium hover:bg-slate-700"
            >
              Select All
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 h-11 rounded-lg bg-slate-800/85 text-slate-100 text-xs font-medium hover:bg-slate-700"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
            <button
              type="button"
              onClick={handleCut}
              className="flex items-center justify-center gap-1.5 h-11 rounded-lg bg-slate-800/85 text-slate-100 text-xs font-medium hover:bg-slate-700"
            >
              <Scissors className="w-3.5 h-3.5" /> Cut
            </button>
            <button
              type="button"
              onClick={handlePasteLatest}
              className="flex items-center justify-center gap-1.5 h-11 rounded-lg bg-slate-800/85 text-slate-100 text-xs font-medium hover:bg-slate-700"
            >
              <ClipboardIcon className="w-3.5 h-3.5" /> Paste
            </button>
            <button
              type="button"
              onClick={handleDeleteWord}
              className="flex items-center justify-center gap-1.5 h-11 rounded-lg bg-rose-900/80 text-rose-100 text-xs font-medium hover:bg-rose-800"
            >
              <Delete className="w-3.5 h-3.5" /> Del Word
            </button>

            <button
              type="button"
              onClick={() => setCursorPos(0)}
              className="h-10 rounded-lg bg-slate-900/80 text-slate-200 text-xs font-medium hover:bg-slate-800"
            >
              Start
            </button>
            <button
              type="button"
              onClick={() => setCursorPos(text.length)}
              className="h-10 rounded-lg bg-slate-900/80 text-slate-200 text-xs font-medium hover:bg-slate-800"
            >
              End
            </button>
            <button
              type="button"
              onClick={() => {
                onTextChange('');
                setCursorPos(0);
              }}
              className="col-span-2 h-10 rounded-lg bg-rose-950/90 text-rose-200 text-xs font-medium hover:bg-rose-900"
            >
              Clear Editor
            </button>
          </div>
        )}

        {/* PANEL 3: CLIPBOARD MANAGER */}
        {panelMode === 'clipboard' && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={clipSearch}
                  onChange={(e) => setClipSearch(e.target.value)}
                  placeholder="ক্লিপবোর্ড খুঁজুন..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
                />
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={newClipDraft}
                  onChange={(e) => setNewClipDraft(e.target.value)}
                  placeholder="নতুন স্নিপেট..."
                  className="w-32 sm:w-44 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newClipDraft.trim()) {
                      onAddClipboardItem(newClipDraft.trim());
                      setNewClipDraft('');
                    }
                  }}
                  className="p-1.5 rounded-lg bg-teal-600 text-white hover:bg-teal-500"
                  title="Add Snippet"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {filteredClips.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-300">
                  কোনো ক্লিপবোর্ড আইটেম নেই। Copy করলে বা উপরে যোগ করলে এখানে দেখাবে।
                </div>
              ) : (
                filteredClips.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-900/80 border border-white/10 hover:border-teal-400/50"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play(theme.soundType, theme.soundVolume, theme.customSoundUrl);
                        insertStringAtCursor(item.text, false);
                      }}
                      className="flex-1 text-left text-xs text-slate-100 truncate hover:text-teal-300"
                      style={{ fontFamily: theme.fontFamily }}
                    >
                      {item.text}
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePinClipboard(item.id)}
                        className={`p-1 rounded ${
                          item.pinned ? 'text-amber-400' : 'text-slate-400 hover:text-white'
                        }`}
                        title={item.pinned ? 'Unpin' : 'Pin'}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteClipboardItem(item.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-400"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* PANEL 4: NUMPAD */}
        {panelMode === 'numpad' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-black/40 border border-white/10">
                <button
                  type="button"
                  onClick={() => setNumpadBangla(true)}
                  className={`px-3 py-1 rounded-md text-xs font-medium ${
                    numpadBangla ? 'bg-teal-600 text-white' : 'text-slate-300'
                  }`}
                >
                  বাংলা (১২৩)
                </button>
                <button
                  type="button"
                  onClick={() => setNumpadBangla(false)}
                  className={`px-3 py-1 rounded-md text-xs font-medium ${
                    !numpadBangla ? 'bg-teal-600 text-white' : 'text-slate-300'
                  }`}
                >
                  English (123)
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPanelMode('keys')}
                className="px-3 py-1 rounded-lg bg-white/10 text-xs text-white hover:bg-white/20"
              >
                কিবোর্ডে ফিরুন
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {BANGLA_NUMPAD_KEYS.map((item, idx) => {
                const val = numpadBangla ? item.bn : item.en;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundEngine.playForKey(theme, 'symbols', false);
                      insertStringAtCursor(val, false);
                    }}
                    style={{ fontFamily: theme.fontFamily }}
                    className="h-11 rounded-lg bg-slate-800/85 text-white text-lg font-medium hover:bg-slate-700 active:scale-95 transition-transform border border-white/10"
                  >
                    {val}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playForKey(theme, 'punctuation', false);
                  insertStringAtCursor(',', false);
                }}
                className="h-10 rounded-lg bg-slate-900/90 text-slate-200 text-base hover:bg-slate-800"
              >
                ,
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playForKey(theme, 'space', true);
                  insertStringAtCursor(' ', false);
                }}
                className="h-10 rounded-lg bg-slate-900/90 text-slate-200 text-xs hover:bg-slate-800"
              >
                Space
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playForKey(theme, 'backspace', true);
                  const { start } = getSelection();
                  if (start > 0) {
                    onTextChange(text.slice(0, start - 1) + text.slice(start));
                    setCursorPos(start - 1);
                  }
                }}
                className="h-10 rounded-lg bg-rose-900/80 text-rose-100 text-sm hover:bg-rose-800"
              >
                ⌫
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playForKey(theme, 'enter', true);
                  insertStringAtCursor('\n', false);
                }}
                className="h-10 rounded-lg bg-blue-700 text-white text-sm hover:bg-blue-600"
              >
                ↵
              </button>
            </div>
          </div>
        )}

        {/* PANEL 5: SYMBOLS & JUKTAKKHOR */}
        {panelMode === 'symbols' && (
          <div className="space-y-2">
            <div className="grid grid-cols-10 gap-1.5 max-h-48 overflow-y-auto pr-1">
              {BANGLA_SYMBOLS.map((sym, idx) => (
                <button
                  key={`${sym}-${idx}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playForKey(theme, 'punctuation', false);
                    insertStringAtCursor(sym, false);
                  }}
                  style={{ fontFamily: theme.fontFamily }}
                  className="h-10 rounded-lg bg-slate-800/85 text-white text-sm font-medium hover:bg-slate-700 active:scale-95 transition-transform border border-white/10"
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PANEL 6: BUILT-IN BANGLA VOICE TYPING */}
        {panelMode === 'voice' && (
          <div className="py-3 px-2 flex flex-col items-center justify-center text-center gap-3">
            <div className="flex items-center gap-2">
              {(['bn-BD', 'bn-IN', 'en-US'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setVoiceLang(lang)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                    voiceLang === lang
                      ? 'bg-emerald-600 text-white'
                      : 'bg-black/40 text-slate-300 border border-white/10'
                  }`}
                >
                  {lang === 'bn-BD' ? 'বাংলা (BD)' : lang === 'bn-IN' ? 'বাংলা (IN)' : 'English'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={voiceActive ? stopVoice : startVoice}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-transform active:scale-95 ${
                voiceActive
                  ? 'bg-rose-600 text-white ring-4 ring-rose-500/35'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              {voiceActive ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
            </button>

            <div className="text-xs text-slate-200 min-h-[20px]">
              {voiceActive ? (
                <span>
                  শুনছি... {voiceInterim ? <strong className="text-emerald-300">{voiceInterim}</strong> : 'বাংলায় কথা বলুন'}
                </span>
              ) : (
                'মাইক্রোফোন বাটনে চাপ দিয়ে বাংলা ভয়েস টাইপিং শুরু করুন'
              )}
            </div>

            {voiceError && (
              <div className="text-xs text-rose-300 bg-rose-950/60 px-3 py-1.5 rounded-lg border border-rose-500/30">
                {voiceError}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
