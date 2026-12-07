import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Monitor,
  Moon,
  Redo2,
  Settings,
  Smartphone,
  Sun,
  Trash2,
  Undo2,
} from 'lucide-react';
import { DashboardAndExport } from './components/DashboardAndExport';
import { ImeSetupActivity } from './components/ImeSetupActivity';
import { InteractiveKeyboard } from './components/InteractiveKeyboard';
import { LayoutDesigner } from './components/LayoutDesigner';
import { RulesStudio } from './components/RulesStudio';
import { ThemeMediaStudio } from './components/ThemeMediaStudio';
import {
  AVRO_PHONETIC_ROWS,
  CUSTOM_BANGLA_ROWS,
  DEFAULT_AVRO_RULES,
  DEFAULT_CLIPBOARD_ITEMS,
  DEFAULT_COMBINATION_RULES,
  DEFAULT_PROFILES,
  DEFAULT_THEME,
  ENGLISH_QWERTY_ROWS,
} from './data/defaultKeyboards';
import {
  ClipboardItem,
  KeyboardModeType,
  KeyboardProfile,
  StudioTab,
  TypingStats,
} from './types/keyboard';
import { downloadAndroidProjectZip } from './utils/androidProjectExporter';

const STORAGE_PROFILES_KEY = 'bornomala_profiles_v1';
const STORAGE_ACTIVE_KEY = 'bornomala_active_profile_v1';
const STORAGE_CLIPBOARD_KEY = 'bornomala_clipboard_v1';
const STORAGE_DARK_KEY = 'bornomala_dark_mode_v1';
const STORAGE_LEARNED_WORDS_KEY = 'bornomala_learned_words_v1';
const STORAGE_SKIP_SETUP_KEY = 'bornomala_skip_setup_v1';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DARK_KEY);
      return saved ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [profiles, setProfiles] = useState<KeyboardProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_KEY) || DEFAULT_PROFILES[0].id;
    } catch {
      return DEFAULT_PROFILES[0].id;
    }
  });

  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CLIPBOARD_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_CLIPBOARD_ITEMS;
  });

  const [learnedWords, setLearnedWords] = useState<{ bn: string[]; en: string[] }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LEARNED_WORDS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { bn: [], en: [] };
  });

  const [skipSetupOnLaunch, setSkipSetupOnLaunch] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SKIP_SETUP_KEY);
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<StudioTab>(() =>
    skipSetupOnLaunch ? 'simulator' : 'setup'
  );
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');

  // Text Editor + Undo/Redo History
  const [editorText, setEditorText] = useState<string>(
    'আমার সোনার বাংলা।\nক-তে দুইবার চাপলে "খ" এবং তিনবার চাপলে "ক্ষ" লেখা হবে।'
  );
  const [historyPast, setHistoryPast] = useState<string[]>([]);
  const [historyFuture, setHistoryFuture] = useState<string[]>([]);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [ruleNotice, setRuleNotice] = useState<string | null>(null);

  const [stats, setStats] = useState<TypingStats>({
    totalKeystrokes: 0,
    doubleTapsTriggered: 0,
    tripleTapsTriggered: 0,
    avroConversions: 0,
    comboRulesApplied: 0,
    voiceDictations: 0,
    sessionStartTime: Date.now(),
  });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_DARK_KEY, JSON.stringify(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Persist profiles & clipboard
  useEffect(() => {
    try {
      // Avoid persisting transient blob URLs for video/audio
      const serializable = profiles.map((p) => {
        const cleanedKeySounds = p.theme.keySounds
          ? Object.fromEntries(
              Object.entries(p.theme.keySounds).map(([cat, cfg]) => [
                cat,
                cfg?.customSoundUrl?.startsWith('blob:')
                  ? { soundType: 'inherit' }
                  : cfg,
              ])
            )
          : undefined;
        return {
          ...p,
          theme: {
            ...p.theme,
            videoBgUrl: p.theme.videoBgUrl.startsWith('blob:') ? '' : p.theme.videoBgUrl,
            customSoundUrl: p.theme.customSoundUrl?.startsWith('blob:')
              ? undefined
              : p.theme.customSoundUrl,
            imageBgUrl: p.theme.imageBgUrl.startsWith('blob:')
              ? DEFAULT_THEME.imageBgUrl
              : p.theme.imageBgUrl,
            keySounds: cleanedKeySounds,
          },
        };
      });
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(serializable));
    } catch {
      // ignore quota errors
    }
  }, [profiles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, activeProfileId);
    } catch {
      // ignore
    }
  }, [activeProfileId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CLIPBOARD_KEY, JSON.stringify(clipboardItems));
    } catch {
      // ignore
    }
  }, [clipboardItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LEARNED_WORDS_KEY, JSON.stringify(learnedWords));
    } catch {
      // ignore
    }
  }, [learnedWords]);

  const handleToggleSkipSetup = (skip: boolean) => {
    setSkipSetupOnLaunch(skip);
    try {
      localStorage.setItem(STORAGE_SKIP_SETUP_KEY, JSON.stringify(skip));
    } catch {
      // ignore
    }
  };

  const handleLearnWord = (word: string, lang: 'bn' | 'en') => {
    const clean = word.trim();
    if (clean.length < 2) return;
    setLearnedWords((prev) => {
      const list = prev[lang];
      if (list.includes(clean)) return prev;
      return {
        ...prev,
        [lang]: [clean, ...list].slice(0, 120),
      };
    });
  };

  const handleTextChangeWithHistory = (nextText: string) => {
    if (nextText === editorText) return;
    setHistoryPast((prev) => [...prev.slice(-49), editorText]);
    setHistoryFuture([]);
    setEditorText(nextText);
    // Auto-learn complete words when space or newline is typed
    if (nextText.length > editorText.length && /[\s\n]$/.test(nextText)) {
      const match = nextText.trimEnd().match(/([A-Za-z]{2,}|[\u0980-\u09FF]{2,})$/);
      if (match) {
        const w = match[1];
        handleLearnWord(w, /^[A-Za-z]+$/.test(w) ? 'en' : 'bn');
      }
    }
  };

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const prev = historyPast[historyPast.length - 1];
    setHistoryPast((p) => p.slice(0, -1));
    setHistoryFuture((f) => [editorText, ...f]);
    setEditorText(prev);
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((f) => f.slice(1));
    setHistoryPast((p) => [...p, editorText]);
    setEditorText(next);
  };

  const updateActiveProfile = (updater: (prev: KeyboardProfile) => KeyboardProfile) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? updater(p) : p))
    );
  };

  const handleAddClipboardItem = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setClipboardItems((prev) => {
      const existing = prev.filter((item) => item.text !== trimmed);
      const pinned = existing.filter((i) => i.pinned);
      const unpinned = existing.filter((i) => !i.pinned);
      const newItem: ClipboardItem = {
        id: `clip-${Date.now()}`,
        text: trimmed,
        pinned: false,
        createdAt: new Date().toISOString(),
      };
      return [...pinned, newItem, ...unpinned].slice(0, 30);
    });
  };

  const handleTogglePinClipboard = (id: string) => {
    setClipboardItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
        .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    );
  };

  const handleDeleteClipboardItem = (id: string) => {
    setClipboardItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCreateProfile = (name: string, mode: KeyboardModeType) => {
    const baseRows =
      mode === 'avro_phonetic'
        ? AVRO_PHONETIC_ROWS
        : mode === 'english_qwerty'
        ? ENGLISH_QWERTY_ROWS
        : CUSTOM_BANGLA_ROWS;
    const created: KeyboardProfile = {
      id: `profile-${Date.now()}`,
      name,
      subtitle: 'Custom user layout',
      mode,
      rows: JSON.parse(JSON.stringify(baseRows)),
      theme: { ...DEFAULT_THEME },
      avroRules: [...DEFAULT_AVRO_RULES],
      combinationRules: [...DEFAULT_COMBINATION_RULES],
      updatedAt: new Date().toISOString(),
    };
    setProfiles((prev) => [...prev, created]);
    setActiveProfileId(created.id);
  };

  const handleDuplicateProfile = (id: string) => {
    const source = profiles.find((p) => p.id === id);
    if (!source) return;
    const copy: KeyboardProfile = {
      ...JSON.parse(JSON.stringify(source)),
      id: `profile-${Date.now()}`,
      name: `${source.name} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    setProfiles((prev) => [...prev, copy]);
    setActiveProfileId(copy.id);
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const remaining = profiles.filter((p) => p.id !== id);
    setProfiles(remaining);
    if (activeProfileId === id) {
      setActiveProfileId(remaining[0].id);
    }
  };

  const handleImportProfileJson = (jsonText: string) => {
    const parsed = JSON.parse(jsonText) as KeyboardProfile;
    if (!parsed.rows || !parsed.theme) throw new Error('Invalid layout');
    const imported: KeyboardProfile = {
      ...parsed,
      id: `profile-imp-${Date.now()}`,
      name: `${parsed.name || 'Imported'} (Imported)`,
      updatedAt: new Date().toISOString(),
    };
    setProfiles((prev) => [...prev, imported]);
    setActiveProfileId(imported.id);
  };

  const handleRecordStat = (delta: Partial<Record<keyof TypingStats, number>>) => {
    setStats((prev) => ({
      ...prev,
      totalKeystrokes: prev.totalKeystrokes + (delta.totalKeystrokes || 0),
      doubleTapsTriggered: prev.doubleTapsTriggered + (delta.doubleTapsTriggered || 0),
      tripleTapsTriggered: prev.tripleTapsTriggered + (delta.tripleTapsTriggered || 0),
      avroConversions: prev.avroConversions + (delta.avroConversions || 0),
      comboRulesApplied: prev.comboRulesApplied + (delta.comboRulesApplied || 0),
      voiceDictations: prev.voiceDictations + (delta.voiceDictations || 0),
    }));
  };

  const triggerRuleNotice = (msg: string) => {
    setRuleNotice(msg);
    window.setTimeout(() => setRuleNotice(null), 2400);
  };

  const handleCopyEditorAll = async () => {
    if (!editorText) return;
    handleAddClipboardItem(editorText);
    try {
      await navigator.clipboard.writeText(editorText);
    } catch {
      // ignore
    }
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 1800);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar Contract: [Brand wordmark] — [5 single-line nav links] — [1 primary CTA] */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('setup')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            বর্ণমালা স্টুডিও
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {(
              [
                { id: 'simulator', label: 'Simulator' },
                { id: 'designer', label: 'Layout & Colors' },
                { id: 'rules', label: 'Avro & Rules' },
                { id: 'theme', label: 'Theme & Media' },
                { id: 'dashboard', label: 'Dashboard & APK' },
              ] as { id: StudioTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'border-teal-600 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => downloadAndroidProjectZip(profiles, activeProfile.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Android IME</span>
          </button>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="md:hidden flex items-center gap-1 px-3 py-1.5 overflow-x-auto border-t border-slate-100 dark:border-slate-800">
          {(
            [
              { id: 'simulator', label: 'Simulator' },
              { id: 'designer', label: 'Layout' },
              { id: 'rules', label: 'Avro/Rules' },
              { id: 'theme', label: 'Theme' },
              { id: 'dashboard', label: 'Dashboard' },
            ] as { id: StudioTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Workspace Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Active Keyboard:
            </span>
            <select
              aria-label="Active Keyboard Selector"
              value={activeProfile.id}
              onChange={(e) => setActiveProfileId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-white"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <span aria-hidden="true">·</span>
            <span>
              {activeProfile.mode === 'avro_phonetic'
                ? 'Avro Phonetic Mode'
                : activeProfile.mode === 'custom_bangla'
                ? 'Custom Bangla + Multi-Tap Mode'
                : 'English QWERTY'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('setup')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 ${
                activeTab === 'setup'
                  ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>IME Setup</span>
            </button>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                  previewDevice === 'mobile'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                  previewDevice === 'desktop'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" /> Wide
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Toggle Light/Dark Studio Theme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* TAB 0: IME SETUP & KEYBOARD SELECT ACTIVITY (DEFAULT ON OPEN) */}
        {activeTab === 'setup' && (
          <ImeSetupActivity
            profiles={profiles}
            activeProfileId={activeProfile.id}
            onSelectProfile={setActiveProfileId}
            onNavigateTab={setActiveTab}
            skipSetupOnLaunch={skipSetupOnLaunch}
            onToggleSkipSetup={handleToggleSkipSetup}
          />
        )}

        {/* TAB 1: LIVE SIMULATOR & TEXT EDITOR */}
        {activeTab === 'simulator' && (
          <div className="flex flex-col items-center">
            <div
              className={`w-full transition-all duration-200 space-y-4 ${
                previewDevice === 'mobile' ? 'max-w-[440px]' : 'max-w-4xl'
              }`}
            >
              {/* Text Editor Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {editorText.length} chars · {editorText.trim() ? editorText.trim().split(/\s+/).length : 0} words
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleUndo}
                      disabled={historyPast.length === 0}
                      className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
                      title="Undo"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleRedo}
                      disabled={historyFuture.length === 0}
                      className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
                      title="Redo"
                    >
                      <Redo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyEditorAll}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      {copiedNotice ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTextChangeWithHistory('')}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      title="Clear Text"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  ref={textareaRef}
                  value={editorText}
                  onChange={(e) => handleTextChangeWithHistory(e.target.value)}
                  rows={5}
                  placeholder="এখানে বাংলা বা অভ্র ফোনেটিক টাইপ করুন..."
                  style={{ fontFamily: activeProfile.theme.fontFamily }}
                  className="w-full p-4 bg-transparent text-base sm:text-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-y leading-relaxed"
                />

                {ruleNotice && (
                  <div className="px-4 py-1.5 bg-teal-50 dark:bg-teal-950/60 border-t border-teal-500/20 text-xs text-teal-700 dark:text-teal-300">
                    {ruleNotice}
                  </div>
                )}
              </div>

              {/* Live Interactive Keyboard */}
              <InteractiveKeyboard
                profile={activeProfile}
                allProfiles={profiles}
                onSwitchProfile={setActiveProfileId}
                text={editorText}
                onTextChange={handleTextChangeWithHistory}
                textareaRef={textareaRef}
                clipboardItems={clipboardItems}
                onAddClipboardItem={handleAddClipboardItem}
                onTogglePinClipboard={handleTogglePinClipboard}
                onDeleteClipboardItem={handleDeleteClipboardItem}
                onUndo={handleUndo}
                onRedo={handleRedo}
                canUndo={historyPast.length > 0}
                canRedo={historyFuture.length > 0}
                onRecordStat={handleRecordStat}
                onLastRuleNotice={triggerRuleNotice}
                customBanglaWords={learnedWords.bn}
                customEnglishWords={learnedWords.en}
                onLearnWord={handleLearnWord}
              />
            </div>
          </div>
        )}

        {/* TAB 2: LAYOUT & PER-KEY COLOR DESIGNER */}
        {activeTab === 'designer' && (
          <LayoutDesigner
            profile={activeProfile}
            onUpdateProfile={updateActiveProfile}
          />
        )}

        {/* TAB 3: AVRO & COMBINATION RULES STUDIO */}
        {activeTab === 'rules' && (
          <RulesStudio
            profile={activeProfile}
            onUpdateProfile={updateActiveProfile}
          />
        )}

        {/* TAB 4: THEME, SOUND, FONT & LIVE WALLPAPER STUDIO */}
        {activeTab === 'theme' && (
          <div className="space-y-6">
            <ThemeMediaStudio
              profile={activeProfile}
              onUpdateProfile={updateActiveProfile}
            />
            {/* Compact Live Preview Strip under Theme Studio */}
            <div className="max-w-lg mx-auto pt-2">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 text-center">
                Live Theme & Wallpaper Preview
              </div>
              <InteractiveKeyboard
                profile={activeProfile}
                allProfiles={profiles}
                onSwitchProfile={setActiveProfileId}
                text={editorText}
                onTextChange={handleTextChangeWithHistory}
                textareaRef={textareaRef}
                clipboardItems={clipboardItems}
                onAddClipboardItem={handleAddClipboardItem}
                onTogglePinClipboard={handleTogglePinClipboard}
                onDeleteClipboardItem={handleDeleteClipboardItem}
                onUndo={handleUndo}
                onRedo={handleRedo}
                canUndo={historyPast.length > 0}
                canRedo={historyFuture.length > 0}
                onRecordStat={handleRecordStat}
                onLastRuleNotice={triggerRuleNotice}
                customBanglaWords={learnedWords.bn}
                customEnglishWords={learnedWords.en}
                onLearnWord={handleLearnWord}
              />
            </div>
          </div>
        )}

        {/* TAB 5: DASHBOARD & ANDROID IME EXPORT */}
        {activeTab === 'dashboard' && (
          <DashboardAndExport
            profiles={profiles}
            activeProfileId={activeProfile.id}
            onSelectProfile={setActiveProfileId}
            onCreateProfile={handleCreateProfile}
            onDuplicateProfile={handleDuplicateProfile}
            onDeleteProfile={handleDeleteProfile}
            onImportProfileJson={handleImportProfileJson}
            stats={stats}
          />
        )}
      </main>
    </div>
  );
}
