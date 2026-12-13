import { Layers, RotateCcw, Scissors } from 'lucide-react';
import { translations } from '../../i18n/translations';

const PRESETS = ['front', 'back', 'right', 'left', 'reset'];

export function CameraBar({
  studyDockOpen,
  currentSystem,
  explodeMode,
  cutActive = false,
  cutPanelOpen = false,
  inline = false,
  onPreset,
  onExplodeSystem,
  onRestoreExploded,
  onToggleCutPanel,
}) {
  const t = translations.pt;

  const pillBar = (
    <div className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-white/12 bg-zinc-900/95 p-1 shadow-xl">
      {(currentSystem || explodeMode === 'all') && (
        <button
          type="button"
          onClick={explodeMode === 'all' ? onRestoreExploded : onExplodeSystem}
          title={explodeMode === 'all' ? t.restoreSystemLabel : t.explodeSystemLabel}
          className={`flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
            explodeMode === 'all'
              ? 'bg-amber-300 text-zinc-950 hover:bg-amber-200'
              : 'text-zinc-200 hover:bg-white/10 hover:text-white'
          }`}
        >
          {explodeMode === 'all' ? (
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Layers className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="sm:hidden">
            {explodeMode === 'all' ? t.restoreExplodedLabel : 'Separar'}
          </span>
          <span className="hidden sm:inline">
            {explodeMode === 'all' ? t.restoreSystemLabel : t.explodeSystemLabel}
          </span>
        </button>
      )}
      {onToggleCutPanel && (
        <button
          type="button"
          onClick={onToggleCutPanel}
          title={t.cutPanelTitle}
          className={`flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
            cutActive || cutPanelOpen
              ? 'bg-amber-300 text-zinc-950 hover:bg-amber-200'
              : 'text-zinc-200 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Scissors className="h-3.5 w-3.5 shrink-0" />
          <span>{t.cutButton}</span>
        </button>
      )}
      {PRESETS.map((preset) => (
        <button
          key={preset}
          type="button"
          onClick={() => onPreset(preset)}
          aria-label={t.cameraPresets[preset]}
          title={t.cameraPresets[preset]}
          className="flex min-h-[34px] shrink-0 items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white sm:px-3"
        >
          {preset === 'reset' ? (
            <>
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{t.cameraPresets[preset]}</span>
            </>
          ) : (
            <span>{t.cameraPresets[preset]}</span>
          )}
        </button>
      ))}
    </div>
  );

  if (inline) {
    return (
      <div className="pointer-events-none mb-2 flex justify-center px-3 xl:hidden">
        {pillBar}
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-10 justify-center px-3 transition-all ${
        studyDockOpen
          ? 'hidden xl:bottom-4 xl:flex'
          : 'bottom-[calc(4.5rem+env(safe-area-inset-bottom))] flex lg:bottom-4'
      }`}
    >
      {pillBar}
    </div>
  );
}
