import { Check, Layers, RotateCcw, Scissors } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { translations } from '../../i18n/translations';

const VIEW_PRESETS = ['front', 'back', 'right', 'left'];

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
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState('front');
  const viewMenuRef = useRef(null);

  useEffect(() => {
    if (!viewMenuOpen) return undefined;
    const handlePointerDown = (event) => {
      if (viewMenuRef.current && !viewMenuRef.current.contains(event.target)) {
        setViewMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setViewMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [viewMenuOpen]);

  const hasTools = Boolean(currentSystem || explodeMode === 'all' || onToggleCutPanel);

  const pillBar = (
    <div className="pointer-events-auto relative flex max-w-full items-center gap-0.5 rounded-full border border-white/12 bg-zinc-900/95 p-1 shadow-xl">
      {(currentSystem || explodeMode === 'all') && (
        <button
          type="button"
          onClick={explodeMode === 'all' ? onRestoreExploded : onExplodeSystem}
          title={explodeMode === 'all' ? t.restoreSystemLabel : t.explodeSystemLabel}
          className={`flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
            explodeMode === 'all'
              ? 'border-white/15 bg-white/12 text-white'
              : 'border-transparent text-zinc-300 hover:bg-white/8 hover:text-white'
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
          className={`flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
            cutActive || cutPanelOpen
              ? 'border-white/15 bg-white/12 text-white'
              : 'border-transparent text-zinc-300 hover:bg-white/8 hover:text-white'
          }`}
        >
          <Scissors className="h-3.5 w-3.5 shrink-0" />
          <span>{t.cutButton}</span>
        </button>
      )}

      {hasTools && (
        <span className="mx-1 h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />
      )}

      {/* Botão Vista ▾ com popover acima do dock */}
      <div ref={viewMenuRef} className="relative">
        <button
          type="button"
          onClick={() => setViewMenuOpen((prev) => !prev)}
          aria-expanded={viewMenuOpen}
          aria-haspopup="menu"
          className={`flex min-h-[34px] shrink-0 items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
            viewMenuOpen
              ? 'border-white/15 bg-white/12 text-white'
              : 'border-transparent text-zinc-300 hover:bg-white/8 hover:text-white'
          }`}
        >
          <span>{t.cameraViewButton}</span>
          <span aria-hidden="true" className="text-[10px] leading-none text-zinc-400">
            ▾
          </span>
        </button>

        {viewMenuOpen && (
          <div
            role="menu"
            className="absolute bottom-full right-0 z-30 mb-2 min-w-[132px] rounded-2xl border border-white/12 bg-zinc-900/98 p-1 shadow-2xl sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
          >
            {VIEW_PRESETS.map((preset) => {
              const isSelected = activeView === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setActiveView(preset);
                    onPreset(preset);
                    setViewMenuOpen(false);
                  }}
                  className={`flex min-h-[34px] w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs font-medium transition ${
                    isSelected
                      ? 'border-white/15 bg-white/12 text-white'
                      : 'border-transparent text-zinc-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <span>{t.cameraPresets[preset]}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-zinc-200" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Resetar câmera (apenas ícone com tooltip) */}
      <button
        type="button"
        onClick={() => {
          setActiveView('front');
          setViewMenuOpen(false);
          onPreset('reset');
        }}
        aria-label={t.resetCameraTooltip}
        title={t.resetCameraTooltip}
        className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-zinc-300 transition hover:bg-white/10 hover:text-white"
      >
        <RotateCcw className="h-3.5 w-3.5 shrink-0" />
      </button>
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
