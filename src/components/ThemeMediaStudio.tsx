import React, { useState } from 'react';
import {
  Film,
  Image as ImageIcon,
  Layers,
  Music,
  Sliders,
  Sparkles,
  Type,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  BANGLA_FONTS,
  GRADIENT_PRESETS,
  WALLPAPER_PRESETS,
} from '../data/defaultKeyboards';
import {
  KeyAnimationType,
  KeySoundCategory,
  KeySoundType,
  KeyboardProfile,
  KeyboardTheme,
  LiveCanvasPreset,
  PerKeySoundSetting,
  WallpaperType,
} from '../types/keyboard';
import { soundEngine } from '../utils/soundEngine';

const KEY_SOUND_CATEGORIES: { id: KeySoundCategory; label: string; hint: string }[] = [
  { id: 'enter', label: 'Enter Key (↵)', hint: 'Return / Submit' },
  { id: 'backspace', label: 'Delete Key (⌫)', hint: 'Backspace' },
  { id: 'space', label: 'Spacebar', hint: 'Space key' },
  { id: 'shift', label: 'Shift Key (⇧)', hint: 'Case / Layer' },
  { id: 'voice', label: 'Voice Key (🎙)', hint: 'Mic button' },
  { id: 'symbols', label: '?১২৩ Key', hint: 'Symbols & Numpad' },
  { id: 'punctuation', label: 'Punctuation', hint: '। , . ! ? ; :' },
];

const SOUND_PRESET_OPTIONS: { value: KeySoundType; label: string }[] = [
  { value: 'mechanical', label: 'Mechanical Switch' },
  { value: 'soft_pop', label: 'Soft Bubble Pop' },
  { value: 'typewriter', label: 'Vintage Typewriter' },
  { value: 'waterdrop', label: 'Waterdrop' },
  { value: 'thock', label: 'Deep Thock' },
  { value: 'chime', label: 'Soft Chime' },
  { value: 'click_crisp', label: 'Crisp Click' },
  { value: 'none', label: 'Muted' },
];

interface ThemeMediaStudioProps {
  profile: KeyboardProfile;
  onUpdateProfile: (updater: (prev: KeyboardProfile) => KeyboardProfile) => void;
}

export const ThemeMediaStudio: React.FC<ThemeMediaStudioProps> = ({
  profile,
  onUpdateProfile,
}) => {
  const [fontStatus, setFontStatus] = useState<string | null>(null);
  const theme = profile.theme;

  const updateTheme = (patch: Partial<KeyboardTheme>) => {
    onUpdateProfile((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      theme: { ...prev.theme, ...patch },
    }));
  };

  const handleCustomFontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const fontName = `CustomFont_${file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9]/g, '_')}`;
      const face = new FontFace(fontName, `url(${dataUrl})`);
      await face.load();
      document.fonts.add(face);
      updateTheme({
        fontFamily: `'${fontName}', 'Hind Siliguri', sans-serif`,
        customFontName: file.name,
        customFontDataUrl: dataUrl,
      });
      setFontStatus(`Loaded custom font: ${file.name}`);
    } catch {
      setFontStatus('Could not parse font file. Use .ttf, .otf, .woff, or .woff2.');
    }
  };

  const handleCustomImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateTheme({ wallpaperType: 'image', imageBgUrl: url });
  };

  const handleCustomVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateTheme({ wallpaperType: 'video', videoBgUrl: url });
  };

  const handleCustomSoundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateTheme({
      soundType: 'custom',
      customSoundUrl: url,
      customSoundName: file.name,
    });
    soundEngine.play('custom', theme.soundVolume, url);
  };

  const updateKeyCategorySound = (
    category: KeySoundCategory,
    patch: Partial<PerKeySoundSetting>
  ) => {
    const existing = theme.keySounds?.[category] || { soundType: 'inherit' };
    updateTheme({
      keySounds: {
        ...(theme.keySounds || {}),
        [category]: { ...existing, ...patch },
      },
    });
  };

  const handleCategoryCustomSoundUpload = (
    category: KeySoundCategory,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateKeyCategorySound(category, {
      soundType: 'custom',
      customSoundUrl: url,
      customSoundName: file.name,
    });
    soundEngine.play('custom', theme.soundVolume, url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Column 1: Dimensions, Gaps & Key Geometry */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
          <Sliders className="w-4 h-4 text-teal-600" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Dimensions, Gaps & Geometry
          </h3>
        </div>

        <SliderField
          label="Row Height"
          value={theme.rowHeight}
          min={34}
          max={72}
          step={1}
          unit="px"
          onChange={(v) => updateTheme({ rowHeight: v })}
        />
        <SliderField
          label="Horizontal Gap"
          value={theme.horizontalGap}
          min={0}
          max={14}
          step={1}
          unit="px"
          onChange={(v) => updateTheme({ horizontalGap: v })}
        />
        <SliderField
          label="Vertical Gap"
          value={theme.verticalGap}
          min={0}
          max={14}
          step={1}
          unit="px"
          onChange={(v) => updateTheme({ verticalGap: v })}
        />
        <SliderField
          label="Key Width Scale (প্রস্থ)"
          value={theme.keyWidthScale}
          min={0.7}
          max={1.35}
          step={0.05}
          unit="x"
          onChange={(v) => updateTheme({ keyWidthScale: v })}
        />
        <SliderField
          label="Key Height Scale (দৈর্ঘ্য)"
          value={theme.keyHeightScale}
          min={0.7}
          max={1.4}
          step={0.05}
          unit="x"
          onChange={(v) => updateTheme({ keyHeightScale: v })}
        />
        <SliderField
          label="Key Corner Radius"
          value={theme.keyRadius}
          min={0}
          max={22}
          step={1}
          unit="px"
          onChange={(v) => updateTheme({ keyRadius: v })}
        />
        <SliderField
          label="Container Padding"
          value={theme.containerPadding}
          min={4}
          max={24}
          step={1}
          unit="px"
          onChange={(v) => updateTheme({ containerPadding: v })}
        />
        <SliderField
          label="Double/Triple Tap Window"
          value={theme.doubleTapWindowMs}
          min={180}
          max={600}
          step={20}
          unit="ms"
          onChange={(v) => updateTheme({ doubleTapWindowMs: v })}
        />

        <label className="flex items-center justify-between pt-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <span>Show 2x / 3x Tap Hints on Keys</span>
          <input
            type="checkbox"
            checked={theme.showTapHints}
            onChange={(e) => updateTheme({ showTapHints: e.target.checked })}
            className="w-4 h-4 accent-teal-600"
          />
        </label>

        <label className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <span>Bangla & English Word Suggestions</span>
          <input
            type="checkbox"
            checked={theme.showWordSuggestions !== false}
            onChange={(e) => updateTheme({ showWordSuggestions: e.target.checked })}
            className="w-4 h-4 accent-teal-600"
          />
        </label>

        <label className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <span>Vowel-less English (fbls → fabulous)</span>
          <input
            type="checkbox"
            checked={theme.vowelLessEnglish !== false}
            onChange={(e) => updateTheme({ vowelLessEnglish: e.target.checked })}
            className="w-4 h-4 accent-teal-600"
          />
        </label>
      </div>

      {/* Column 2: Typography, Colors, Sound & Animation */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
          <Type className="w-4 h-4 text-teal-600" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Font, Colors, Sound & Animation
          </h3>
        </div>

        <SliderField
          label="Font Size"
          value={theme.fontSize}
          min={12}
          max={26}
          step={1}
          unit="px"
          onChange={(v) => updateTheme({ fontSize: v })}
        />

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            Bangla Font Family
          </label>
          <select
            value={theme.fontFamily}
            onChange={(e) => updateTheme({ fontFamily: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
          >
            {BANGLA_FONTS.map((f) => (
              <option key={f.id} value={f.stack}>
                {f.label}
              </option>
            ))}
            {theme.customFontName && (
              <option value={theme.fontFamily}>Custom: {theme.customFontName}</option>
            )}
          </select>
        </div>

        <div>
          <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-teal-500 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Custom Font (.ttf / .otf / .woff2)</span>
            <input
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              onChange={handleCustomFontUpload}
              className="hidden"
            />
          </label>
          {fontStatus && (
            <p className="mt-1 text-[11px] text-teal-600 dark:text-teal-400">{fontStatus}</p>
          )}
        </div>

        {/* Global Key Colors */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <ColorPickerBox
            label="Key Background"
            value={theme.keyBgColor}
            onChange={(v) => updateTheme({ keyBgColor: v })}
          />
          <ColorPickerBox
            label="Key Text"
            value={theme.keyTextColor}
            onChange={(v) => updateTheme({ keyTextColor: v })}
          />
          <ColorPickerBox
            label="Special Key Bg"
            value={theme.specialKeyBgColor}
            onChange={(v) => updateTheme({ specialKeyBgColor: v })}
          />
          <ColorPickerBox
            label="Special Text"
            value={theme.specialKeyTextColor}
            onChange={(v) => updateTheme({ specialKeyTextColor: v })}
          />
        </div>

        <SliderField
          label="Key Glass Opacity"
          value={theme.keyBgOpacity}
          min={0.25}
          max={1}
          step={0.05}
          unit=""
          onChange={(v) => updateTheme({ keyBgOpacity: v })}
        />

        {/* Animation & Sound */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Key Press Animation
            </label>
            <select
              value={theme.animation}
              onChange={(e) => updateTheme({ animation: e.target.value as KeyAnimationType })}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            >
              <option value="pop">Scale Pop</option>
              <option value="bounce">Spring Bounce</option>
              <option value="ripple">Teal Ripple Glow</option>
              <option value="keycap3d">3D Keycap Press</option>
              <option value="none">None</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Key Press Sound
              </label>
              <select
                value={theme.soundType}
                onChange={(e) => updateTheme({ soundType: e.target.value as KeySoundType })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              >
                {SOUND_PRESET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
                {theme.customSoundUrl && (
                  <option value="custom">Custom: {theme.customSoundName}</option>
                )}
              </select>
            </div>
            <button
              type="button"
              onClick={() =>
                soundEngine.play(theme.soundType, theme.soundVolume, theme.customSoundUrl)
              }
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1"
            >
              <Volume2 className="w-3.5 h-3.5" /> Test
            </button>
          </div>

          <SliderField
            label="Sound Volume"
            value={theme.soundVolume}
            min={0}
            max={1}
            step={0.05}
            unit=""
            onChange={(v) => updateTheme({ soundVolume: v })}
          />

          <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-teal-500 cursor-pointer">
            <Music className="w-3.5 h-3.5" />
            <span>Upload Default Key Sound (.mp3 / .wav / .ogg)</span>
            <input
              type="file"
              accept="audio/*"
              onChange={handleCustomSoundUpload}
              className="hidden"
            />
          </label>

          {/* Per-Key Sound Customization */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Per-Key Press Sounds
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Individual key audio
              </span>
            </div>

            <div className="space-y-1.5">
              {KEY_SOUND_CATEGORIES.map((cat) => {
                const setting = theme.keySounds?.[cat.id] || { soundType: 'inherit' };
                return (
                  <div
                    key={cat.id}
                    className="flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70"
                  >
                    <div className="min-w-[104px] shrink-0">
                      <div className="text-[11px] font-medium text-slate-800 dark:text-slate-100 leading-tight">
                        {cat.label}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        {setting.customSoundName ? setting.customSoundName : cat.hint}
                      </div>
                    </div>

                    <select
                      aria-label={`${cat.label} sound`}
                      value={setting.soundType}
                      onChange={(e) =>
                        updateKeyCategorySound(cat.id, {
                          soundType: e.target.value as KeySoundType | 'inherit',
                        })
                      }
                      className="flex-1 min-w-0 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] text-slate-900 dark:text-white"
                    >
                      <option value="inherit">Global Default</option>
                      {SOUND_PRESET_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                      {setting.customSoundUrl && (
                        <option value="custom">Custom File</option>
                      )}
                    </select>

                    <label
                      className="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-teal-500 cursor-pointer shrink-0"
                      title={`Upload custom audio for ${cat.label}`}
                    >
                      <Upload className="w-3 h-3" />
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleCategoryCustomSoundUpload(cat.id, e)}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        soundEngine.playForKey(theme, cat.id, cat.id !== 'punctuation')
                      }
                      className="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-teal-600 shrink-0"
                      title={`Test ${cat.label} sound`}
                    >
                      <Volume2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Column 3: Wallpaper, Video & Live Canvas Background */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
          <Layers className="w-4 h-4 text-teal-600" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Wallpaper, Video & Live Background
          </h3>
        </div>

        <div className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {(
            [
              { id: 'image', label: 'Image' },
              { id: 'live_canvas', label: 'Live' },
              { id: 'video', label: 'Video' },
              { id: 'gradient', label: 'Grad' },
              { id: 'solid', label: 'Solid' },
            ] as { id: WallpaperType; label: string }[]
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => updateTheme({ wallpaperType: mode.id })}
              className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                theme.wallpaperType === mode.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {theme.wallpaperType === 'image' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {WALLPAPER_PRESETS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => updateTheme({ imageBgUrl: wp.url })}
                  className={`relative rounded-lg overflow-hidden border text-left ${
                    theme.imageBgUrl === wp.url
                      ? 'border-teal-500 ring-2 ring-teal-500/40'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <img
                    src={wp.url}
                    alt={wp.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-20 object-cover"
                  />
                  <span className="block px-2 py-1 text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate">
                    {wp.name}
                  </span>
                </button>
              ))}
            </div>
            <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-teal-500 cursor-pointer">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Upload Wallpaper Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCustomImageUpload}
                className="hidden"
              />
            </label>
          </div>
        )}

        {theme.wallpaperType === 'live_canvas' && (
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'aurora', label: 'Aurora Flow' },
                { id: 'stars', label: 'Starfield Drift' },
                { id: 'waves', label: 'Padma Waves' },
                { id: 'rain', label: 'Monsoon Rain' },
                { id: 'embers', label: 'Warm Embers' },
              ] as { id: LiveCanvasPreset; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => updateTheme({ liveCanvasPreset: p.id })}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium ${
                  theme.liveCanvasPreset === p.id
                    ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        )}

        {theme.wallpaperType === 'video' && (
          <div className="space-y-3">
            <label className="flex flex-col items-center justify-center gap-2 px-4 py-6 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-teal-500 cursor-pointer text-center">
              <Film className="w-5 h-5 text-teal-600" />
              <span>Upload Looping Video (.mp4 / .webm) for Keyboard Background</span>
              <input
                type="file"
                accept="video/*"
                onChange={handleCustomVideoUpload}
                className="hidden"
              />
            </label>
            {theme.videoBgUrl && (
              <p className="text-[11px] text-teal-600 dark:text-teal-400">
                Video wallpaper active. Lower Key Glass Opacity to see video clearly.
              </p>
            )}
          </div>
        )}

        {theme.wallpaperType === 'gradient' && (
          <div className="grid grid-cols-1 gap-2">
            {GRADIENT_PRESETS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => updateTheme({ gradientBg: g.css })}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium text-white ${
                  theme.gradientBg === g.css ? 'ring-2 ring-teal-500' : 'border-slate-700'
                }`}
                style={{ backgroundImage: g.css }}
              >
                <span>{g.name}</span>
              </button>
            ))}
          </div>
        )}

        {theme.wallpaperType === 'solid' && (
          <ColorPickerBox
            label="Solid Keyboard Background"
            value={theme.solidBgColor}
            onChange={(v) => updateTheme({ solidBgColor: v })}
          />
        )}

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <SliderField
            label="Background Blur"
            value={theme.bgBlur}
            min={0}
            max={16}
            step={1}
            unit="px"
            onChange={(v) => updateTheme({ bgBlur: v })}
          />
          <SliderField
            label="Contrast Dimming Scrim"
            value={theme.bgDim}
            min={0}
            max={0.85}
            step={0.05}
            unit=""
            onChange={(v) => updateTheme({ bgDim: v })}
          />
        </div>
      </div>
    </div>
  );
};

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}) => (
  <div>
    <div className="flex justify-between text-xs mb-1">
      <span className="text-slate-600 dark:text-slate-300">{label}</span>
      <span className="font-mono tabular-nums text-slate-900 dark:text-white">
        {Number.isInteger(step) ? value : value.toFixed(2)}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full accent-teal-600"
    />
  </div>
);

const ColorPickerBox: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
}> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
    <span className="text-xs text-slate-700 dark:text-slate-200">{label}</span>
    <input
      type="color"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
    />
  </div>
);
