import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  Keyboard,
  Plus,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { KeyboardModeType, KeyboardProfile, TypingStats } from '../types/keyboard';
import {
  downloadAndroidProjectZip,
  generateAndroidProjectFiles,
} from '../utils/androidProjectExporter';

interface DashboardAndExportProps {
  profiles: KeyboardProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (name: string, mode: KeyboardModeType) => void;
  onDuplicateProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onImportProfileJson: (jsonText: string) => void;
  stats: TypingStats;
}

export const DashboardAndExport: React.FC<DashboardAndExportProps> = ({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onDuplicateProfile,
  onDeleteProfile,
  onImportProfileJson,
  stats,
}) => {
  const [newName, setNewName] = useState('');
  const [newMode, setNewMode] = useState<KeyboardModeType>('custom_bangla');
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const androidFiles = useMemo(
    () => generateAndroidProjectFiles(profiles, activeProfileId),
    [profiles, activeProfileId]
  );
  const [selectedFilePath, setSelectedFilePath] = useState(
    androidFiles[6]?.path || androidFiles[0]?.path || ''
  );

  const selectedFile =
    androidFiles.find((f) => f.path === selectedFilePath) || androidFiles[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProfile(newName.trim(), newMode);
    setNewName('');
  };

  const handleExportConfigJson = () => {
    const active = profiles.find((p) => p.id === activeProfileId) || profiles[0];
    const blob = new Blob([JSON.stringify(active, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.name.replace(/\s+/g, '_')}_keyboard.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportProfileJson(text);
      setImportMsg(`Imported "${file.name}" successfully.`);
    } catch {
      setImportMsg('Invalid JSON keyboard config file.');
    }
  };

  const handleDownloadAndroidZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadAndroidProjectZip(profiles, activeProfileId);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Real Session Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label="Session Keystrokes" value={stats.totalKeystrokes} />
        <StatTile
          label="Double & Triple Taps"
          value={stats.doubleTapsTriggered + stats.tripleTapsTriggered}
        />
        <StatTile
          label="Avro & Combo Conversions"
          value={stats.avroConversions + stats.comboRulesApplied}
        />
        <StatTile label="Voice Dictations" value={stats.voiceDictations} />
      </div>

      {/* Saved Keyboards Selector & Profile Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Keyboard Profiles & Switcher
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                একাধিক কাস্টম বাংলা বা অভ্র কিবোর্ড তৈরি করুন এবং যেকোনো সময় সিলেক্ট করুন।
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportConfigJson}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" /> Export JSON
              </button>
              <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Import JSON
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {importMsg && (
            <div className="text-xs text-teal-600 dark:text-teal-400">{importMsg}</div>
          )}

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {profiles.map((p) => {
              const isActive = p.id === activeProfileId;
              return (
                <div
                  key={p.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Keyboard className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {p.mode === 'avro_phonetic'
                          ? 'Avro Phonetic'
                          : p.mode === 'custom_bangla'
                          ? 'Custom Bangla'
                          : 'English QWERTY'}{' '}
                        · {p.rows.length} rows · {p.combinationRules.filter((r) => r.enabled).length} combo rules
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectProfile(p.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                        isActive
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isActive && <Check className="w-3.5 h-3.5" />}
                      <span>{isActive ? 'Selected' : 'Select'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateProfile(p.id)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Duplicate Keyboard"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(p.id)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                        title="Delete Keyboard"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Create New Keyboard Form */}
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Create New Keyboard
          </h3>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Keyboard Name
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="যেমন: আমার বাংলা ২"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Base Engine Template
            </label>
            <select
              value={newMode}
              onChange={(e) => setNewMode(e.target.value as KeyboardModeType)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            >
              <option value="custom_bangla">Custom Bangla Grid (Double/Triple Tap)</option>
              <option value="avro_phonetic">Avro Phonetic (Custom Rules)</option>
              <option value="english_qwerty">English QWERTY</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-teal-600 text-white text-xs font-medium hover:bg-teal-500"
          >
            <Plus className="w-4 h-4" /> Create Keyboard
          </button>
        </form>
      </div>

      {/* Android IME Project Export (.APK & .AAB Build Pipeline) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-teal-600" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Android IME Source Export (For .APK & Google Play .AAB)
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              এই ওয়েব স্যান্ডবক্সে Android SDK / Java JDK না থাকায় সরাসরি বাইনারি <span className="font-mono">.apk</span> বা <span className="font-mono">.aab</span> ফাইল এখানে কম্পাইল করা সম্ভব নয়। তবে নিচের বাটন থেকে আপনার সমস্ত কাস্টম কালার, ডাবল/ট্রিপল ট্যাপ, অভ্র রুল এবং লেআউটসহ সম্পূর্ণ Android Studio Kotlin IME প্রজেক্ট (.zip) ডাউনলোড করে এক ক্লিকে <span className="font-mono">.apk</span> (মোবাইল ইনস্টল) এবং <span className="font-mono">.aab</span> (Google Play Console) বিল্ড করতে পারবেন।
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadAndroidZip}
            disabled={downloadingZip}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-500 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <FolderArchive className="w-4 h-4" />
            <span>
              {downloadingZip
                ? 'Packaging Project...'
                : 'Download Android Project (.zip)'}
            </span>
          </button>
        </div>

        {/* Source Code Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 space-y-1 max-h-80 overflow-y-auto pr-1">
            {androidFiles.map((file) => (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedFilePath(file.path)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs font-mono transition-colors ${
                  selectedFile?.path === file.path
                    ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-500/30'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{file.path}</span>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-mono text-slate-300">
              <span>{selectedFile?.path}</span>
              <span>{selectedFile?.language}</span>
            </div>
            <pre className="p-4 text-xs font-mono text-slate-200 overflow-auto max-h-72 leading-relaxed">
              <code>{selectedFile?.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatTile: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
    <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
      {value}
    </div>
  </div>
);
