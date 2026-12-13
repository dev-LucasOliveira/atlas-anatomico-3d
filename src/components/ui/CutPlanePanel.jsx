import { Eye, EyeOff, FlipHorizontal2, Microscope, RotateCcw, Scissors, X } from 'lucide-react';
import { SECTION_PIECES } from '../../data/sectionPieces';
import { translations } from '../../i18n/translations';
import { CUT_AXES, CUT_PRESETS, getCutPresetById, getCutRange } from '../../utils/cutPlane';

export function CutPlanePanel({
  cutState,
  language,
  catalogById,
  selectedId,
  selectedStructure,
  studyDockOpen,
  onChangeAxis,
  onChangePosition,
  onToggleInvert,
  onToggleGuide,
  onApplyPreset,
  onOpenSectionPiece,
  onSelectInternalStructure,
  onDisableCut,
  onClose,
}) {
  const t = translations.pt;
  const [min, max] = getCutRange(cutState.axis, selectedStructure, cutState.presetId);
  const clampedPos = Math.min(Math.max(cutState.position, min), max);
  const cmLabel = `${(clampedPos * 100).toFixed(1)} cm`;
  const activePreset = getCutPresetById(cutState.presetId);
  const internalStructures = (activePreset?.featuredIds ?? [])
    .map((id) => catalogById[id])
    .filter(Boolean);

  return (
    <section
      aria-label={t.cutPanelTitle}
      className={`pointer-events-auto fixed z-20 w-[calc(100vw-1.5rem)] max-w-xs rounded-2xl border border-white/12 bg-zinc-900/95 p-3.5 text-zinc-100 shadow-2xl sm:w-80 ${
        studyDockOpen
          ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 hidden xl:block'
          : 'bottom-[calc(8rem+env(safe-area-inset-bottom))] left-3 lg:bottom-16 lg:left-4'
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scissors className="h-4 w-4 text-amber-300" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
            {t.cutPanelTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.cutCloseLabel}
          className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Peças de laboratório 3D em alta definição (piloto) */}
      {onOpenSectionPiece && (
        <div className="mb-3 rounded-xl border border-amber-300/25 bg-amber-300/5 p-2">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
            <Microscope className="h-3.5 w-3.5 shrink-0" />
            <span>Peças de Laboratório 3D (HD)</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {SECTION_PIECES.map((piece) => (
              <button
                key={piece.id}
                type="button"
                onClick={() => onOpenSectionPiece(piece.id)}
                className="rounded-lg border border-amber-300/25 bg-zinc-950/80 px-2 py-1.5 text-left transition hover:border-amber-300/60 hover:bg-amber-300/15"
              >
                <p className="truncate text-xs font-semibold text-zinc-100">
                  {piece.id === 'head_sagittal' ? 'Cabeça & Nariz' : 'Encéfalo Vascular'}
                </p>
                <p className="truncate text-[10px] text-amber-200/80">Abrir peça real 3D</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Presets rápidos de cortes anatômicos */}
      <div className="mb-3">
        <p className="mb-1.5 text-[11px] font-medium text-zinc-400">{t.cutPresetsLabel}</p>
        <div className="grid grid-cols-2 gap-1.5">
          {CUT_PRESETS.map((preset) => {
            const label = t.cutPresets[preset.id];
            const active = cutState.enabled && cutState.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset.id)}
                className={`rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-amber-300/60 bg-amber-300/15 text-amber-100'
                    : 'border-white/10 bg-zinc-950/60 text-zinc-200 hover:border-white/25 hover:bg-white/5'
                }`}
              >
                <p className="truncate text-xs font-semibold">{label.title}</p>
                <p className="truncate text-[10px] text-zinc-400">{label.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Escolha do plano anatômico */}
      <div className="mb-3">
        <p className="mb-1.5 text-[11px] font-medium text-zinc-400">{t.cutPlaneLabel}</p>
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-zinc-950/70 p-1">
          {CUT_AXES.map((axis) => {
            const active = cutState.enabled && cutState.axis === axis;
            return (
              <button
                key={axis}
                type="button"
                onClick={() => onChangeAxis(axis)}
                className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-amber-300 text-zinc-950'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {t.cutAxes[axis]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Slider de profundidade */}
      <div className="mb-3">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-medium text-zinc-400">{t.cutDepthLabel}</span>
          <span className="font-mono text-amber-300">{cmLabel}</span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={0.002}
          value={clampedPos}
          onChange={(e) => onChangePosition(Number(e.target.value))}
          aria-label={t.cutDepthLabel}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-700 accent-amber-300"
        />
        {selectedStructure && !cutState.presetId && (
          <p className="mt-1 truncate text-[10px] text-zinc-400">
            {t.cutFocusedHint(selectedStructure.names.pt)}
          </p>
        )}
      </div>

      {/* Ações rápidas */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleInvert}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
            cutState.inverted
              ? 'border-amber-300/50 bg-amber-300/15 text-amber-200'
              : 'border-white/10 bg-zinc-950/60 text-zinc-200 hover:bg-white/10'
          }`}
        >
          <FlipHorizontal2 className="h-3.5 w-3.5 shrink-0" />
          <span>{t.cutInvertLabel}</span>
        </button>

        <button
          type="button"
          onClick={onToggleGuide}
          title={t.cutGuideLabel}
          aria-label={t.cutGuideLabel}
          className={`flex items-center justify-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
            cutState.showGuide
              ? 'border-white/15 bg-zinc-950/60 text-zinc-200 hover:bg-white/10'
              : 'border-white/10 bg-zinc-950/40 text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {cutState.showGuide ? (
            <Eye className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <EyeOff className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>

        {cutState.enabled && (
          <button
            type="button"
            onClick={onDisableCut}
            className="flex items-center justify-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span>{t.cutDisableLabel}</span>
          </button>
        )}
      </div>

      {internalStructures.length > 0 && (
        <div className="mt-3 border-t border-white/10 pt-2.5">
          <p className="mb-1.5 text-[11px] font-medium text-zinc-400">
            {t.cutInternalListLabel} ({internalStructures.length})
          </p>
          <div className="no-scrollbar flex max-h-36 flex-wrap gap-1 overflow-y-auto pr-0.5">
            {internalStructures.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectInternalStructure(item.id)}
                  className={`rounded-lg border px-2 py-1 text-left text-[11px] transition ${
                    isSelected
                      ? 'border-amber-300/70 bg-amber-300 text-zinc-950 font-semibold'
                      : 'border-white/10 bg-zinc-950/70 text-zinc-200 hover:border-amber-300/40 hover:text-amber-100'
                  }`}
                >
                  {item.names[language] ?? item.names.pt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="mt-2.5 text-[10px] leading-relaxed text-zinc-400">
        {t.cutClickInsideHint}
      </p>
    </section>
  );
}
