import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Eraser,
  Palette,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { KeyActionType, KeyConfig, KeyboardProfile, KeyboardRow } from '../types/keyboard';

interface LayoutDesignerProps {
  profile: KeyboardProfile;
  onUpdateProfile: (updater: (prev: KeyboardProfile) => KeyboardProfile) => void;
}

const KEY_TYPES: { value: KeyActionType; label: string }[] = [
  { value: 'char', label: 'Character Key' },
  { value: 'space', label: 'Spacebar' },
  { value: 'backspace', label: 'Backspace' },
  { value: 'enter', label: 'Enter' },
  { value: 'shift', label: 'Shift' },
  { value: 'mode_symbols', label: 'Symbols Toggle' },
  { value: 'mode_numpad', label: 'Numpad Toggle' },
  { value: 'mode_clipboard', label: 'Clipboard Toggle' },
  { value: 'mode_voice', label: 'Voice Typing' },
  { value: 'mode_edit', label: 'Edit Tools' },
  { value: 'switch_keyboard', label: 'Switch Keyboard' },
];

const QUICK_SWATCHES = [
  '#1e293b', '#0f172a', '#134e4a', '#172554', '#3b0764',
  '#7f1d1d', '#7c2d12', '#065f46', '#1d4ed8', '#be185d',
];

export const LayoutDesigner: React.FC<LayoutDesignerProps> = ({
  profile,
  onUpdateProfile,
}) => {
  const [selectedLoc, setSelectedLoc] = useState<{ rowId: string; keyId: string }>({
    rowId: profile.rows[1]?.id || profile.rows[0]?.id || '',
    keyId: profile.rows[1]?.keys[0]?.id || profile.rows[0]?.keys[0]?.id || '',
  });

  const activeRow = profile.rows.find((r) => r.id === selectedLoc.rowId) || profile.rows[0];
  const activeKey =
    activeRow?.keys.find((k) => k.id === selectedLoc.keyId) || activeRow?.keys[0];

  const updateKey = (rowId: string, keyId: string, patch: Partial<KeyConfig>) => {
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: prev.rows.map((row) =>
        row.id !== rowId
          ? row
          : {
              ...row,
              keys: row.keys.map((k) => (k.id === keyId ? { ...k, ...patch } : k)),
            }
      ),
    }));
  };

  const moveKey = (rowId: string, keyId: string, dir: -1 | 1) => {
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: prev.rows.map((row) => {
        if (row.id !== rowId) return row;
        const idx = row.keys.findIndex((k) => k.id === keyId);
        const target = idx + dir;
        if (idx < 0 || target < 0 || target >= row.keys.length) return row;
        const nextKeys = [...row.keys];
        const [item] = nextKeys.splice(idx, 1);
        nextKeys.splice(target, 0, item);
        return { ...row, keys: nextKeys };
      }),
    }));
  };

  const addKeyToRow = (rowId: string) => {
    const newId = `k-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newKey: KeyConfig = {
      id: newId,
      label: 'অ',
      output: 'অ',
      doubleTapOutput: 'আ',
      type: 'char',
      widthWeight: 1,
      heightScale: 1,
    };
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: prev.rows.map((row) =>
        row.id === rowId ? { ...row, keys: [...row.keys, newKey] } : row
      ),
    }));
    setSelectedLoc({ rowId, keyId: newId });
  };

  const duplicateKey = (rowId: string, key: KeyConfig) => {
    const newId = `k-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const cloned: KeyConfig = { ...key, id: newId };
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: prev.rows.map((row) => {
        if (row.id !== rowId) return row;
        const idx = row.keys.findIndex((k) => k.id === key.id);
        const next = [...row.keys];
        next.splice(idx + 1, 0, cloned);
        return { ...row, keys: next };
      }),
    }));
    setSelectedLoc({ rowId, keyId: newId });
  };

  const deleteKey = (rowId: string, keyId: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: prev.rows.map((row) => {
        if (row.id !== rowId || row.keys.length <= 1) return row;
        return { ...row, keys: row.keys.filter((k) => k.id !== keyId) };
      }),
    }));
  };

  const addRow = () => {
    const rowId = `row-${Date.now()}`;
    const keyId = `k-${Date.now()}`;
    const newRow: KeyboardRow = {
      id: rowId,
      keys: [
        { id: keyId, label: 'ক', output: 'ক', type: 'char', widthWeight: 1, heightScale: 1 },
        { id: `${keyId}-2`, label: 'খ', output: 'খ', type: 'char', widthWeight: 1, heightScale: 1 },
        { id: `${keyId}-3`, label: 'গ', output: 'গ', type: 'char', widthWeight: 1, heightScale: 1 },
      ],
    };
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: [...prev.rows, newRow],
    }));
    setSelectedLoc({ rowId, keyId });
  };

  const removeRow = (rowId: string) => {
    if (profile.rows.length <= 1) return;
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: prev.rows.filter((r) => r.id !== rowId),
    }));
  };

  const applyRowRainbowColors = () => {
    const rowColors = ['#1e3a8a', '#134e4a', '#3b0764', '#7c2d12', '#1e293b'];
    const rowTexts = ['#dbeafe', '#ccfbf1', '#f3e8ff', '#ffedd5', '#f8fafc'];
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: prev.rows.map((row, idx) => ({
        ...row,
        keys: row.keys.map((k) =>
          k.type === 'char'
            ? {
                ...k,
                bgColor: rowColors[idx % rowColors.length],
                textColor: rowTexts[idx % rowTexts.length],
              }
            : k
        ),
      })),
    }));
  };

  const clearAllKeyColors = () => {
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      rows: prev.rows.map((row) => ({
        ...row,
        keys: row.keys.map((k) => ({
          ...k,
          bgColor: undefined,
          textColor: undefined,
          borderColor: undefined,
        })),
      })),
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 cols: Visual Interactive Key Matrix */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Visual Bangla Layout & Per-Key Color Matrix
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              যেকোনো key-তে ক্লিক করে বর্ণ, ডাবল/ট্রিপল ট্যাপ, দৈর্ঘ্য-প্রস্থ এবং আলাদা রঙ পরিবর্তন করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={applyRowRainbowColors}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <Palette className="w-3.5 h-3.5" /> Row Palette
            </button>
            <button
              type="button"
              onClick={clearAllKeyColors}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <Eraser className="w-3.5 h-3.5" /> Reset Colors
            </button>
            <button
              type="button"
              onClick={addRow}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-600 text-white hover:bg-teal-500"
            >
              <Plus className="w-3.5 h-3.5" /> Add Row
            </button>
          </div>
        </div>

        {/* Rows Matrix */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          {profile.rows.map((row, rowIdx) => (
            <div key={row.id} className="flex items-center gap-1.5">
              <div className="flex-1 flex items-stretch gap-1">
                {row.keys.map((key) => {
                  const isSelected = activeKey?.id === key.id && activeRow?.id === row.id;
                  const bg =
                    key.bgColor ||
                    (key.type !== 'char'
                      ? profile.theme.specialKeyBgColor
                      : profile.theme.keyBgColor);
                  const txt =
                    key.textColor ||
                    (key.type !== 'char'
                      ? profile.theme.specialKeyTextColor
                      : profile.theme.keyTextColor);

                  return (
                    <button
                      key={key.id}
                      type="button"
                      onClick={() => setSelectedLoc({ rowId: row.id, keyId: key.id })}
                      style={{
                        flexGrow: key.widthWeight,
                        flexBasis: 0,
                        minWidth: 0,
                        backgroundColor: bg,
                        color: txt,
                        fontFamily: profile.theme.fontFamily,
                      }}
                      className={`relative h-12 rounded-lg flex flex-col items-center justify-center px-1 transition-all ${
                        isSelected
                          ? 'ring-2 ring-teal-400 ring-offset-2 ring-offset-slate-950 scale-[1.03] z-10'
                          : 'opacity-95 hover:opacity-100 border border-white/10'
                      }`}
                    >
                      {key.doubleTapOutput && (
                        <span className="absolute top-0.5 right-1 text-[9px] opacity-65 leading-none">
                          {key.doubleTapOutput}
                        </span>
                      )}
                      {key.tripleTapOutput && (
                        <span className="absolute bottom-0.5 right-1 text-[8px] opacity-50 leading-none">
                          {key.tripleTapOutput}
                        </span>
                      )}
                      <span className="text-sm font-medium truncate max-w-full">
                        {key.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1 shrink-0 pl-1">
                <button
                  type="button"
                  onClick={() => addKeyToRow(row.id)}
                  title={`Add key to row ${rowIdx + 1}`}
                  className="p-1.5 rounded-md bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                {profile.rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    title={`Remove row ${rowIdx + 1}`}
                    className="p-1.5 rounded-md bg-slate-800 text-rose-400 hover:bg-rose-950"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right 5 cols: Selected Key Inspector */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        {activeKey && activeRow ? (
          <>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Key Inspector — <span style={{ fontFamily: profile.theme.fontFamily }}>{activeKey.label}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ID: <span className="font-mono">{activeKey.id}</span>
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveKey(activeRow.id, activeKey.id, -1)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Move Key Left"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveKey(activeRow.id, activeKey.id, 1)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Move Key Right"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateKey(activeRow.id, activeKey)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Duplicate Key"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteKey(activeRow.id, activeKey.id)}
                  disabled={activeRow.keys.length <= 1}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-40"
                  title="Delete Key"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Display Label
                </label>
                <input
                  type="text"
                  value={activeKey.label}
                  onChange={(e) => updateKey(activeRow.id, activeKey.id, { label: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Key Action Type
                </label>
                <select
                  value={activeKey.type}
                  onChange={(e) =>
                    updateKey(activeRow.id, activeKey.id, {
                      type: e.target.value as KeyActionType,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                >
                  {KEY_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tap Multi-outputs */}
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Single Tap
                </label>
                <input
                  type="text"
                  value={activeKey.output}
                  onChange={(e) => updateKey(activeRow.id, activeKey.id, { output: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-teal-600 dark:text-teal-400 mb-1">
                  Double Tap (2x)
                </label>
                <input
                  type="text"
                  value={activeKey.doubleTapOutput || ''}
                  placeholder="যেমন: খ"
                  onChange={(e) =>
                    updateKey(activeRow.id, activeKey.id, {
                      doubleTapOutput: e.target.value || undefined,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                  Triple Tap (3x)
                </label>
                <input
                  type="text"
                  value={activeKey.tripleTapOutput || ''}
                  placeholder="যেমন: ক্ষ"
                  onChange={(e) =>
                    updateKey(activeRow.id, activeKey.id, {
                      tripleTapOutput: e.target.value || undefined,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Shift & Long Press */}
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Shift Label
                </label>
                <input
                  type="text"
                  value={activeKey.shiftLabel || ''}
                  onChange={(e) =>
                    updateKey(activeRow.id, activeKey.id, {
                      shiftLabel: e.target.value || undefined,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Shift Output
                </label>
                <input
                  type="text"
                  value={activeKey.shiftOutput || ''}
                  onChange={(e) =>
                    updateKey(activeRow.id, activeKey.id, {
                      shiftOutput: e.target.value || undefined,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Long Press
                </label>
                <input
                  type="text"
                  value={activeKey.longPressOutput || ''}
                  onChange={(e) =>
                    updateKey(activeRow.id, activeKey.id, {
                      longPressOutput: e.target.value || undefined,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Per-Key Colors */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Per-Key Custom Colors
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateKey(activeRow.id, activeKey.id, {
                      bgColor: undefined,
                      textColor: undefined,
                      borderColor: undefined,
                    })
                  }
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <RotateCcw className="w-3 h-3" /> Use Global Theme
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                  <span className="text-xs text-slate-700 dark:text-slate-200">Key Fill</span>
                  <input
                    type="color"
                    value={activeKey.bgColor || profile.theme.keyBgColor}
                    onChange={(e) =>
                      updateKey(activeRow.id, activeKey.id, { bgColor: e.target.value })
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>
                <div className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                  <span className="text-xs text-slate-700 dark:text-slate-200">Text Color</span>
                  <input
                    type="color"
                    value={activeKey.textColor || profile.theme.keyTextColor}
                    onChange={(e) =>
                      updateKey(activeRow.id, activeKey.id, { textColor: e.target.value })
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>
              </div>

              {/* Quick Swatches */}
              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => updateKey(activeRow.id, activeKey.id, { bgColor: swatch })}
                    style={{ backgroundColor: swatch }}
                    className="w-6 h-6 rounded-md border border-white/20 hover:scale-110 transition-transform"
                    title={`Set key color ${swatch}`}
                  />
                ))}
              </div>
            </div>

            {/* Per-Key Width & Height */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-300">Key Width (প্রস্থ)</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {activeKey.widthWeight.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={5}
                  step={0.1}
                  value={activeKey.widthWeight}
                  onChange={(e) =>
                    updateKey(activeRow.id, activeKey.id, {
                      widthWeight: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-teal-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-300">Key Height Scale (দৈর্ঘ্য)</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {(activeKey.heightScale || 1).toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.6}
                  step={0.05}
                  value={activeKey.heightScale || 1}
                  onChange={(e) =>
                    updateKey(activeRow.id, activeKey.id, {
                      heightScale: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-teal-600"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="text-xs text-slate-500">Select a key from the matrix to edit.</div>
        )}
      </div>
    </div>
  );
};
