import { Eye, EyeOff, RotateCcw, X } from 'lucide-react';
import { SYSTEM_GLB_PATHS } from '../../hooks/useAvailableGlbSystems';
import { translations } from '../../i18n/translations';

const SYSTEM_META = [
  { id: 'skeletal', badgeColor: 'bg-stone-300' },
  { id: 'muscular', badgeColor: 'bg-rose-400' },
  { id: 'vascular', badgeColor: 'bg-red-500' },
  { id: 'nervous', badgeColor: 'bg-yellow-300' },
  { id: 'organs', badgeColor: 'bg-amber-400' },
];

export function LayersPanel({
  language,
  layers,
  activatedSystems,
  catalog,
  availableGlbs,
  showFascia,
  open,
  onClose,
  onToggleFascia,
  onToggleLayer,
  onChangeOpacity,
  onResetLayers,
}) {
  const t = translations[language];
  const anyGlbLoaded = Object.values(availableGlbs).some(Boolean);

  const countBySystem = SYSTEM_META.reduce((acc, item) => {
    acc[item.id] = catalog.filter((s) => s.system === item.id).length;
    return acc;
  }, {});

  return (
    <aside
      className={`fixed left-3 top-36 z-20 w-68 max-w-[calc(100vw-1.5rem)] transition-all duration-200 sm:left-4 sm:top-20 ${
        open
          ? 'pointer-events-auto translate-x-0 opacity-100'
          : 'pointer-events-none -translate-x-5 opacity-0'
      }`}
    >
      <div className="custom-scrollbar flex max-h-[calc(100dvh-9rem)] flex-col gap-2.5 overflow-y-auto rounded-2xl border border-white/10 bg-zinc-900/95 p-3 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {t.layersTitle}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onResetLayers}
              title={t.showAllLayers}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-300 transition hover:bg-white/8 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.showAllLayers}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.clearSelection}
              className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/8 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {SYSTEM_META.map(({ id, badgeColor }) => {
            const state = layers[id];
            const hasGlb = availableGlbs[id];
            const isMissingGlb = anyGlbLoaded && !hasGlb;
            const fileName = SYSTEM_GLB_PATHS[id].split('/').pop();

            return (
              <div
                key={id}
                className={`rounded-xl border p-2.5 transition ${
                  isMissingGlb
                    ? 'border-white/5 bg-zinc-950/40 opacity-50'
                    : state.visible
                      ? 'border-white/12 bg-white/[0.06]'
                      : 'border-white/5 bg-zinc-950/35 opacity-70 hover:opacity-95'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={isMissingGlb}
                    onClick={() => onToggleLayer(id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left disabled:cursor-not-allowed"
                  >
                    <span className={`h-2 w-2 shrink-0 rounded-full ${badgeColor}`} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-zinc-100">{t.systems[id]}</p>
                      <p className="text-[10px] text-zinc-400">
                        {isMissingGlb
                          ? `Exportar ${fileName}`
                          : hasGlb && !activatedSystems?.[id]
                            ? t.clickToLoadLabel
                            : t.itemsCountLabel(countBySystem[id])}
                      </p>
                    </div>
                  </button>

                  {!isMissingGlb && (
                    <button
                      type="button"
                      onClick={() => onToggleLayer(id)}
                      aria-label={t.systems[id]}
                      className={`rounded-lg p-1.5 transition ${
                        state.visible
                          ? 'bg-white/12 text-white hover:bg-white/20'
                          : 'text-zinc-500 hover:bg-white/8 hover:text-zinc-300'
                      }`}
                    >
                      {state.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>

                {!isMissingGlb && state.visible && (
                  <div className="mt-2.5 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-zinc-400">{t.opacityLabel}</span>
                      <input
                        type="range"
                        min={0.15}
                        max={1}
                        step={0.05}
                        value={state.opacity}
                        onChange={(e) => onChangeOpacity(id, parseFloat(e.target.value))}
                        className="h-1 w-full cursor-pointer accent-amber-400"
                      />
                      <span className="w-8 text-right text-[10px] tabular-nums text-zinc-300">
                        {Math.round(state.opacity * 100)}%
                      </span>
                    </div>

                    {(id === 'muscular' || id === 'organs' || id === 'nervous') && hasGlb && (
                      <label className="flex cursor-pointer items-center gap-2 text-[11px] text-zinc-300 select-none">
                        <input
                          type="checkbox"
                          checked={showFascia}
                          onChange={onToggleFascia}
                          className="h-3.5 w-3.5 rounded accent-amber-400"
                        />
                        <span>{t.showFasciaLabel}</span>
                      </label>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
