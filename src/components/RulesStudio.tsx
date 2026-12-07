import React, { useState } from 'react';
import { GitMerge, Languages, Plus, Search, Trash2 } from 'lucide-react';
import { AvroRule, CombinationRule, KeyboardProfile } from '../types/keyboard';
import { transliterateAvroWord } from '../utils/avroEngine';

interface RulesStudioProps {
  profile: KeyboardProfile;
  onUpdateProfile: (updater: (prev: KeyboardProfile) => KeyboardProfile) => void;
}

export const RulesStudio: React.FC<RulesStudioProps> = ({ profile, onUpdateProfile }) => {
  const [activeTab, setActiveTab] = useState<'avro' | 'combination'>('avro');
  const [search, setSearch] = useState('');

  // New Avro Rule State
  const [newAvroPattern, setNewAvroPattern] = useState('');
  const [newAvroBangla, setNewAvroBangla] = useState('');
  const [newAvroDesc, setNewAvroDesc] = useState('');
  const [avroTestInput, setAvroTestInput] = useState('ami banglay gan gai');

  // New Combination Rule State
  const [newComboSeq, setNewComboSeq] = useState('');
  const [newComboOut, setNewComboOut] = useState('');
  const [newComboDesc, setNewComboDesc] = useState('');

  const addAvroRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAvroPattern.trim() || !newAvroBangla.trim()) return;
    const rule: AvroRule = {
      id: `av-custom-${Date.now()}`,
      pattern: newAvroPattern.trim(),
      bangla: newAvroBangla.trim(),
      description: newAvroDesc.trim() || `Custom map: ${newAvroPattern.trim()} → ${newAvroBangla.trim()}`,
      enabled: true,
      category: 'custom',
    };
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      avroRules: [rule, ...prev.avroRules],
    }));
    setNewAvroPattern('');
    setNewAvroBangla('');
    setNewAvroDesc('');
  };

  const toggleAvroRule = (id: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      avroRules: prev.avroRules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  };

  const deleteAvroRule = (id: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      avroRules: prev.avroRules.filter((r) => r.id !== id),
    }));
  };

  const addComboRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComboSeq.trim() || !newComboOut.trim()) return;
    const rule: CombinationRule = {
      id: `cb-${Date.now()}`,
      sequence: newComboSeq.trim(),
      output: newComboOut.trim(),
      description: newComboDesc.trim() || `${newComboSeq.trim()} → ${newComboOut.trim()}`,
      enabled: true,
    };
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      combinationRules: [rule, ...prev.combinationRules],
    }));
    setNewComboSeq('');
    setNewComboOut('');
    setNewComboDesc('');
  };

  const toggleComboRule = (id: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      combinationRules: prev.combinationRules.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const deleteComboRule = (id: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      combinationRules: prev.combinationRules.filter((r) => r.id !== id),
    }));
  };

  const filteredAvro = profile.avroRules.filter(
    (r) =>
      r.pattern.toLowerCase().includes(search.toLowerCase()) ||
      r.bangla.includes(search) ||
      r.description.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCombos = profile.combinationRules.filter(
    (r) =>
      r.sequence.toLowerCase().includes(search.toLowerCase()) ||
      r.output.includes(search) ||
      r.description.toLowerCase().includes(search.toLowerCase())
  );

  const avroTestPreview = avroTestInput
    .split(/(\s+)/)
    .map((part) => (/^\s+$/.test(part) ? part : transliterateAvroWord(part, profile.avroRules)))
    .join('');

  return (
    <div className="space-y-6">
      {/* Sub-tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('avro')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'avro'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Avro Phonetic Key Map</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('combination')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'combination'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <GitMerge className="w-3.5 h-3.5" />
            <span>Key Combination Rules</span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নিয়ম খুঁজুন..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {activeTab === 'avro' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Add Custom Avro Rule + Live Sandbox */}
          <div className="lg:col-span-4 space-y-5">
            <form
              onSubmit={addAvroRule}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Add Custom Avro Key-Map Rule
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                অভ্র ফোনেটিক মোডে নিজের মতো ইংরেজি → বাংলা শর্টকাট সেট করুন।
              </p>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Latin Key Sequence
                </label>
                <input
                  type="text"
                  value={newAvroPattern}
                  onChange={(e) => setNewAvroPattern(e.target.value)}
                  placeholder="যেমন: bd বা w বা q"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Bangla Output
                </label>
                <input
                  type="text"
                  value={newAvroBangla}
                  onChange={(e) => setNewAvroBangla(e.target.value)}
                  placeholder="যেমন: বাংলাদেশ বা ও"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={newAvroDesc}
                  onChange={(e) => setNewAvroDesc(e.target.value)}
                  placeholder="বর্ণনা"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-teal-600 text-white text-xs font-medium hover:bg-teal-500"
              >
                <Plus className="w-4 h-4" /> Add Avro Mapping
              </button>
            </form>

            {/* Live Avro Test Box */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Live Avro Engine Tester
              </h4>
              <input
                type="text"
                value={avroTestInput}
                onChange={(e) => setAvroTestInput(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white"
              />
              <div
                className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-base text-slate-900 dark:text-white min-h-[48px]"
                style={{ fontFamily: profile.theme.fontFamily }}
              >
                {avroTestPreview}
              </div>
            </div>
          </div>

          {/* Right: Avro Rules Table */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="max-h-[520px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/95 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Latin Key</th>
                    <th className="py-2.5 px-4 font-medium">Bangla</th>
                    <th className="py-2.5 px-4 font-medium">Type</th>
                    <th className="py-2.5 px-4 font-medium">Description</th>
                    <th className="py-2.5 px-4 font-medium text-right">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredAvro.map((rule) => (
                    <tr
                      key={rule.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="py-2.5 px-4 font-mono font-semibold text-teal-600 dark:text-teal-400">
                        {rule.pattern}
                      </td>
                      <td
                        className="py-2.5 px-4 text-sm font-medium text-slate-900 dark:text-white"
                        style={{ fontFamily: profile.theme.fontFamily }}
                      >
                        {rule.bangla}
                      </td>
                      <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400 capitalize">
                        {rule.category}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                        {rule.description}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={rule.enabled}
                            onChange={() => toggleAvroRule(rule.id)}
                            className="w-4 h-4 accent-teal-600 cursor-pointer"
                          />
                          {rule.category === 'custom' && (
                            <button
                              type="button"
                              onClick={() => deleteAvroRule(rule.id)}
                              className="p-1 text-rose-500 hover:text-rose-600"
                              title="Delete custom rule"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'combination' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={addComboRule}
            className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Create Key Combination Rule
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              পরপর কয়েকটি বর্ণ বা শর্টকাট চাপলে স্বয়ংক্রিয়ভাবে যুক্তাক্ষর বা শব্দে রূপান্তর হবে।
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Key Sequence (use + between keys)
              </label>
              <input
                type="text"
                value={newComboSeq}
                onChange={(e) => setNewComboSeq(e.target.value)}
                placeholder="যেমন: ক+্+ষ বা ;dhk"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Result Output
              </label>
              <input
                type="text"
                value={newComboOut}
                onChange={(e) => setNewComboOut(e.target.value)}
                placeholder="যেমন: ক্ষ বা ঢাকা"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Description
              </label>
              <input
                type="text"
                value={newComboDesc}
                onChange={(e) => setNewComboDesc(e.target.value)}
                placeholder="নিয়মের বিবরণ"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-teal-600 text-white text-xs font-medium hover:bg-teal-500"
            >
              <Plus className="w-4 h-4" /> Save Combination Rule
            </button>
          </form>

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="max-h-[480px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/95 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Key Sequence</th>
                    <th className="py-2.5 px-4 font-medium">Output</th>
                    <th className="py-2.5 px-4 font-medium">Description</th>
                    <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredCombos.map((rule) => (
                    <tr
                      key={rule.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="py-2.5 px-4 font-mono text-indigo-600 dark:text-indigo-400">
                        {rule.sequence}
                      </td>
                      <td
                        className="py-2.5 px-4 text-sm font-semibold text-slate-900 dark:text-white"
                        style={{ fontFamily: profile.theme.fontFamily }}
                      >
                        {rule.output}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                        {rule.description}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={rule.enabled}
                            onChange={() => toggleComboRule(rule.id)}
                            className="w-4 h-4 accent-teal-600 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => deleteComboRule(rule.id)}
                            className="p-1 text-rose-500 hover:text-rose-600"
                            title="Delete rule"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
