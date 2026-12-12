import { Layers, RotateCcw } from 'lucide-react';
import { translations } from '../../i18n/translations';

const PRESETS = ['front', 'back', 'right', 'left', 'reset'];

export function CameraBar({
  studyDockOpen,
  currentSystem,
  explodeMode,
  onPreset,
  onExplodeSystem,
  onRestoreExploded,
}) {
  const t = translations.pt;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-10 justify-center px-3 transition-all ${
        studyDockOpen
          ? 'hidden xl:bottom-4 xl:flex'
          : 'bottom-[calc(4.5rem+env(safe-area-inset-bottom))] flex lg:bottom-4'
      }`}
    >
      <div className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-white/12 bg-zinc-900/95 p-1 shadow-xl">
        {(currentSystem || explodeMode === 'all') && (
          <button
            type="button"
            onClick={explodeMode === 'all' ? onRestoreExploded : onExplodeSystem}
            className={`flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              explodeMode === 'all'
                ? 'bg-amber-300 text-zinc-950 hover:bg-amber-200'
                : 'text-zinc-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            {explodeMode === 'all' ? (
              <RotateCcw className="h-3.5 w-3.5" />
            ) : (
              <Layers className="h-3.5 w-3.5" />
            )}
            <span>
              {explodeMode === 'all' ? t.restoreSystemLabel : t.explodeSystemLabel}
            </span>
          </button>
        )}
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onPreset(preset)}
            className="flex min-h-[34px] shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            {preset === 'reset' && <RotateCcw className="h-3.5 w-3.5" />}
            <span>{t.cameraPresets[preset]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
