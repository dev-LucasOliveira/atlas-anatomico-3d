import { RotateCcw } from 'lucide-react';
import { translations } from '../../i18n/translations';

const PRESETS = ['front', 'back', 'right', 'left', 'reset'];

export function CameraBar({ language, hasSelection, onPreset }) {
  const t = translations[language];

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-10 flex flex-col items-center gap-1.5 px-3 transition-all ${
        hasSelection ? 'bottom-[46dvh] lg:bottom-4' : 'bottom-4'
      }`}
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-slate-700/70 bg-slate-900/85 p-1 shadow-xl backdrop-blur-md">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onPreset(preset)}
            className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800 hover:text-cyan-300"
          >
            {preset === 'reset' && <RotateCcw className="h-3 w-3" />}
            <span>{t.cameraPresets[preset]}</span>
          </button>
        ))}
      </div>

      <p className="hidden text-[11px] text-slate-400/90 md:block">{t.controlsHintDesktop}</p>
      <p className="text-[10px] text-slate-400/90 md:hidden">{t.controlsHintMobile}</p>
    </div>
  );
}
