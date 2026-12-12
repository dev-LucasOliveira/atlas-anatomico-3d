import { RotateCcw } from 'lucide-react';
import { translations } from '../../i18n/translations';

const PRESETS = ['front', 'back', 'right', 'left', 'reset'];

export function CameraBar({ language, hasSelection, onPreset }) {
  const t = translations[language];

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-10 flex justify-center px-3 transition-all ${
        hasSelection ? 'bottom-[46dvh] lg:bottom-4' : 'bottom-4'
      }`}
    >
      <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/10 bg-zinc-900/75 p-1 shadow-xl backdrop-blur-xl">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onPreset(preset)}
            className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            {preset === 'reset' && <RotateCcw className="h-3 w-3" />}
            <span>{t.cameraPresets[preset]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
