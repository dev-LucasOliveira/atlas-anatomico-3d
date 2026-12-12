import { Eye, EyeOff, RotateCcw, X } from 'lucide-react';
import { translations } from '../../i18n/translations';
import { SYSTEM_GLB_PATHS } from '../../hooks/useAvailableGlbSystems';

const SYSTEM_META = [
  { id: 'skeletal', badgeColor: 'bg-amber-200' },
  { id: 'muscular', badgeColor: 'bg-rose-400' },
  { id: 'vascular', badgeColor: 'bg-red-500' },
  { id: 'organs', badgeColor: 'bg-pink-400' },
];

export function LayersPanel({
  language,
  layers,
  activatedSystems,
  catalog,
  availableGlbs,
  showFascia,
  onToggleFascia,
  onToggleLayer,
  onChangeOpacity,
  onResetLayers,
  mobileOpen,
  onCloseMobile,
}) {
  const t = translations[language];
  const anyGlbLoaded = Object.values(availableGlbs).some(Boolean);

  const countBySystem = SYSTEM_META.reduce((acc, item) => {
    acc[item.id] = catalog.filter((s) => s.system === item.id).length;
    return acc;
  }, {});

  return (
    <aside
      className={`fixed left-3 top-36 z-20 w-72 max-w-[calc(100vw-1.5rem)] transition-all duration-200 sm:top-28 lg:pointer-events-auto lg:translate-x-0 lg:opacity-100 ${
        mobileOpen
          ? 'pointer-events-auto translate-x-0 opacity-100'
          : 'pointer-events-none -translate-x-6 opacity-0 lg:block'
      }`}
    >
      <div className="custom-scrollbar flex max-h-[calc(100dvh-10rem)] flex-col gap-3 overflow-y-auto rounded-2xl border border-slate-700/70 bg-slate-900/90 p-3.5 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {t.layersTitle}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onResetLayers}
              title={t.showAllLayers}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-cyan-300 hover:bg-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.cameraPresets.reset}</span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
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
                    ? 'border-slate-800/60 bg-slate-950/50 opacity-60'
                    : state.visible
                      ? 'border-slate-700/80 bg-slate-800/60'
                      : 'border-slate-800/60 bg-slate-900/40 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={isMissingGlb}
                    onClick={() => onToggleLayer(id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-not-allowed"
                  >
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${badgeColor}`} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-100">{t.systems[id]}</p>
                      <p className="text-[10px] text-slate-400">
                        {isMissingGlb
                          ? `Exportar ${fileName} no Blender`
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
                          ? 'bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25'
                          : 'bg-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {state.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  )}
                </div>

                {!isMissingGlb && state.visible && (
                  <div className="mt-2 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400">{t.opacityLabel}</span>
                      <input
                        type="range"
                        min={0.15}
                        max={1}
                        step={0.05}
                        value={state.opacity}
                        onChange={(e) => onChangeOpacity(id, parseFloat(e.target.value))}
                        className="h-1.5 w-full cursor-pointer accent-cyan-400"
                      />
                      <span className="w-8 text-right text-[10px] tabular-nums text-slate-300">
                        {Math.round(state.opacity * 100)}%
                      </span>
                    </div>

                    {(id === 'muscular' || id === 'organs') && hasGlb && (
                      <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-300 select-none">
                        <input
                          type="checkbox"
                          checked={showFascia}
                          onChange={onToggleFascia}
                          className="h-3.5 w-3.5 rounded accent-cyan-400"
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

        {/* Status do modelo 3D (Protótipo vs Z-Anatomy .glb) */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t.modelSourceTitle}
          </p>
          <p className="mt-0.5 text-xs font-medium text-cyan-300">
            {anyGlbLoaded ? 'Z-Anatomy (.GLB)' : t.modelSourcePrototype}
          </p>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
            {anyGlbLoaded
              ? 'Ossos, músculos, vasos e órgãos do Z-Anatomy carregados em public/models/.'
              : t.modelSourceGlbHint}
          </p>
        </div>
      </div>
    </aside>
  );
}
