import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Keyboard,
  Mic,
  Palette,
  Settings,
  Smartphone,
  Volume2,
} from 'lucide-react';
import { KeyboardProfile, StudioTab } from '../types/keyboard';
import { soundEngine } from '../utils/soundEngine';

interface ImeSetupActivityProps {
  profiles: KeyboardProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onNavigateTab: (tab: StudioTab) => void;
  skipSetupOnLaunch: boolean;
  onToggleSkipSetup: (skip: boolean) => void;
}

export const ImeSetupActivity: React.FC<ImeSetupActivityProps> = ({
  profiles,
  activeProfileId,
  onSelectProfile,
  onNavigateTab,
  skipSetupOnLaunch,
  onToggleSkipSetup,
}) => {
  const [micStatus, setMicStatus] = useState<'idle' | 'granted' | 'denied'>('idle');
  const [soundTested, setSoundTested] = useState(false);
  const [imePreviewEnabled, setImePreviewEnabled] = useState(true);

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0];

  const handleRequestMic = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMicStatus('denied');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicStatus('granted');
    } catch {
      setMicStatus('denied');
    }
  };

  const handleTestAudio = () => {
    soundEngine.playForKey(activeProfile.theme, 'voice', true);
    setSoundTested(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            বর্ণমালা IME Setup & Keyboard Select
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            অ্যাপ চালু করার পর আপনার IME পারমিশন সেটআপ করুন এবং পছন্দের বাংলা বা অভ্র কিবোর্ড সিলেক্ট করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('simulator')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-500 transition-colors whitespace-nowrap shrink-0"
        >
          <span>Open Keyboard Simulator</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Step 1: IME Setup Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                01. IME Setup & Permissions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Web simulator ও Android IME উভয়ের প্রস্তুতি
              </p>
            </div>
            <Settings className="w-4 h-4 text-teal-600" />
          </div>

          {/* Setup Row 1: Enable Bornomala IME */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Smartphone className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Enable Bornomala Input Method
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {imePreviewEnabled
                      ? 'Web IME Engine ready · Android project exportable'
                      : 'Enable to test layouts & typing rules'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setImePreviewEnabled((v) => !v)}
                className={`px-3 py-1 rounded-lg text-xs font-medium shrink-0 ${
                  imePreviewEnabled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {imePreviewEnabled ? 'Enabled' : 'Enable'}
              </button>
            </div>
          </div>

          {/* Setup Row 2: Voice Typing Microphone Permission */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Mic className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Bangla Voice Typing Permission
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {micStatus === 'granted'
                      ? 'Microphone access granted for bn-BD speech'
                      : micStatus === 'denied'
                      ? 'Mic blocked or unavailable — check browser settings'
                      : 'Allow mic access for built-in Bangla voice input'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRequestMic}
                className={`px-3 py-1 rounded-lg text-xs font-medium shrink-0 ${
                  micStatus === 'granted'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800'
                }`}
              >
                {micStatus === 'granted' ? 'Granted' : 'Grant Mic'}
              </button>
            </div>
          </div>

          {/* Setup Row 3: Key Press Audio Engine */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Volume2 className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Per-Key Audio & Sound Engine
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {soundTested
                      ? 'Audio engine active & calibrated'
                      : 'Test Enter, Backspace, Spacebar & Voice sounds'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleTestAudio}
                className={`px-3 py-1 rounded-lg text-xs font-medium shrink-0 ${
                  soundTested
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800'
                }`}
              >
                {soundTested ? 'Ready' : 'Test Sound'}
              </button>
            </div>
          </div>

          {/* Android Setup Note */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Android ফোনের জন্য Kotlin IME প্রজেক্ট এক্সপোর্ট করুন
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('dashboard')}
              className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
            >
              Android Export →
            </button>
          </div>
        </div>

        {/* Step 2: Keyboard Select Activity */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                02. Select Keyboard Layout (কিবোর্ড সিলেক্ট করুন)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ব্যবহার করার জন্য নিচের তালিকা থেকে আপনার পছন্দের কিবোর্ড বেছে নিন
              </p>
            </div>
            <Keyboard className="w-4 h-4 text-teal-600" />
          </div>

          <div className="space-y-3">
            {profiles.map((p) => {
              const isSelected = p.id === activeProfile.id;
              const previewKeys = p.rows[1]?.keys.slice(0, 7) || p.rows[0]?.keys.slice(0, 7) || [];
              return (
                <div
                  key={p.id}
                  onClick={() => onSelectProfile(p.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProfile(p.id);
                    }
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-teal-500 bg-teal-50/60 dark:bg-teal-950/30 ring-1 ring-teal-500/40'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-teal-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isSelected ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Keyboard className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {p.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {p.mode === 'avro_phonetic'
                            ? 'Avro Phonetic Engine'
                            : p.mode === 'custom_bangla'
                            ? 'Custom Bangla · 2x/3x Tap'
                            : 'English QWERTY'}{' '}
                          · {p.rows.length} rows
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProfile(p.id);
                        onNavigateTab('simulator');
                      }}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-teal-600 text-white hover:bg-teal-500'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{isSelected ? 'Use This Keyboard' : 'Select & Open'}</span>
                    </button>
                  </div>

                  {/* Mini visual key swatch strip */}
                  <div className="mt-3 flex items-center gap-1.5 overflow-hidden">
                    {previewKeys.map((k) => (
                      <span
                        key={k.id}
                        style={{
                          backgroundColor: k.bgColor || p.theme.keyBgColor,
                          color: k.textColor || p.theme.keyTextColor,
                          fontFamily: p.theme.fontFamily,
                        }}
                        className="px-2.5 py-1 rounded text-xs font-medium border border-white/10 shrink-0"
                      >
                        {k.label}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={skipSetupOnLaunch}
                onChange={(e) => onToggleSkipSetup(e.target.checked)}
                className="w-4 h-4 accent-teal-600"
              />
              <span>Skip Setup screen on next app launch</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('designer')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Customize Keys</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('simulator')}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-500"
              >
                <span>Start Typing</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
