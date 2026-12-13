import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Expand,
  Eye,
  EyeOff,
  Focus,
  MapPin,
  RotateCcw,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { translations } from '../../i18n/translations';

export function StructureDetailsPanel({
  language,
  showLatinSubtitle,
  structure,
  catalogById,
  landmarks,
  activeLandmarkId,
  showLandmarks,
  isIsolated,
  blocked,
  reviewMode,
  explodeMode,
  hiddenStructures,
  onToggleIsolate,
  onToggleLandmarks,
  onSelectLandmark,
  onClearSelection,
  onSelectRelated,
  onHideSelected,
  onRestoreHidden,
  onBackToReview,
  onExplodeSelected,
  onRestoreExploded,
  onFocusExploded,
  onShowWholeModel,
  embedded = false,
}) {
  const t = translations.pt;
  const [mobileExpanded, setMobileExpanded] = useState(true);

  if (blocked || !structure) return null;

  const proseLang = 'pt';
  const relatedItems = (structure.connections ?? []).map((id) => catalogById[id]).filter(Boolean);
  const primaryName = structure.names[language];
  const showLatin = showLatinSubtitle && language !== 'la' && structure.names.la !== primaryName;

  const panel = (
    <div
      className={
        embedded
          ? 'flex flex-col'
          : 'pointer-events-auto flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/96 shadow-2xl shadow-black/55'
      }
    >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-2 border-b border-white/8 px-3.5 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium text-zinc-200">
                {t.systems[structure.system]}
              </span>
              <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400">
                {t.regions[structure.region]}
              </span>
            </div>
            <h2 className="mt-1.5 text-base font-semibold leading-snug text-white">
              {primaryName}
            </h2>
            {showLatin && (
              <p className="mt-0.5 text-xs italic text-zinc-400">{structure.names.la}</p>
            )}
          </div>

          {!embedded && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMobileExpanded((prev) => !prev)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/8 hover:text-white lg:hidden"
                aria-label="Alternar detalhes"
              >
                {mobileExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronUp className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onClearSelection}
                title={t.clearSelection}
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/8 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Conteúdo */}
        <div
          className={
            embedded
              ? 'px-3.5 pb-4 pt-3'
              : `custom-scrollbar overflow-y-auto px-3.5 pb-3.5 pt-3 transition-all ${
                  mobileExpanded ? 'max-h-[38dvh] lg:max-h-[calc(100dvh-11rem)]' : 'hidden lg:block'
                }`
          }
        >
          {reviewMode && (
            <button
              type="button"
              onClick={onBackToReview}
              className="mb-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-xs font-medium text-amber-100 transition hover:bg-amber-300/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.quizBackToReview}
            </button>
          )}

          {/* Barra compacta de ações em 1 linha (alvos de toque >= 42px) */}
          {!structure.isSectionStructure && (
            <div className={`mb-3.5 grid gap-1.5 ${reviewMode ? 'grid-cols-1' : 'grid-cols-3'}`}>
              <button
                type="button"
                onClick={onToggleIsolate}
                className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                  isIsolated
                    ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                    : 'border border-white/12 bg-white/[0.06] text-zinc-100 hover:bg-white/12'
                }`}
              >
                <Focus className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{isIsolated ? 'Contexto' : 'Isolar'}</span>
              </button>

              {!reviewMode && (
                <button
                  type="button"
                  onClick={onHideSelected}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08]"
                >
                  <EyeOff className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.hideSelectedLabel}</span>
                </button>
              )}

              {!reviewMode && (
                <button
                  type="button"
                  onClick={explodeMode === 'selected' ? onRestoreExploded : onExplodeSelected}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                    explodeMode === 'selected'
                      ? 'border border-amber-300/40 bg-amber-300/18 text-amber-100 hover:bg-amber-300/25'
                      : 'border border-amber-300/25 bg-amber-300/8 text-amber-100 hover:border-amber-300/45 hover:bg-amber-300/14'
                  }`}
                >
                  {explodeMode === 'selected' ? (
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Expand className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="truncate">
                    {explodeMode === 'selected' ? 'Desfazer' : 'Separar'}
                  </span>
                </button>
              )}
            </div>
          )}

          {!reviewMode && explodeMode === 'selected' && (
            <div className="mb-3.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onFocusExploded}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-amber-300/25 bg-amber-300/8 px-2.5 py-1.5 text-xs text-amber-100 transition hover:border-amber-300/45 hover:bg-amber-300/12"
              >
                <Focus className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.focusExplodedLabel}</span>
              </button>
              <button
                type="button"
                onClick={onShowWholeModel}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08]"
              >
                <Eye className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.showWholeModelLabel}</span>
              </button>
            </div>
          )}

          {!reviewMode && hiddenStructures.length > 0 && (
            <div className="mb-3.5 rounded-xl border border-white/8 bg-zinc-950/45 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                {t.hiddenStructuresTitle}
              </p>
              <div className="mt-1.5 grid gap-1">
                {hiddenStructures.map((hidden) => (
                  <button
                    key={hidden.id}
                    type="button"
                    onClick={() => onRestoreHidden(hidden.id)}
                    title={t.hiddenRestoreLabel}
                    className="flex min-h-[36px] items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-zinc-300 transition hover:bg-white/8 hover:text-white"
                  >
                    <span className="truncate">{hidden.names[language]}</span>
                    <Eye className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3.5">
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                {t.summaryLabel}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {structure.summary[proseLang]}
              </p>
            </div>

            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                {t.functionLabel}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {structure.functionText[proseLang]}
              </p>
            </div>

            {landmarks && landmarks.length > 0 && (
              <div className="rounded-xl border border-white/8 bg-zinc-950/55 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-amber-300">
                    <MapPin className="h-3.5 w-3.5" />
                    <h3 className="text-[10px] font-semibold uppercase tracking-wider">
                      {t.landmarksTitle} ({landmarks.length})
                    </h3>
                  </div>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[10px] text-zinc-400">
                    <input
                      type="checkbox"
                      checked={showLandmarks}
                      onChange={onToggleLandmarks}
                      className="h-3 w-3 rounded accent-amber-400"
                    />
                    <span>{t.showLandmarksLabel}</span>
                  </label>
                </div>

                <div className="mt-2 grid grid-cols-1 gap-1.5 md:grid-cols-2 xl:grid-cols-1">
                  {landmarks.map((lm) => {
                    const isActive = activeLandmarkId === lm.id;
                    return (
                      <button
                        key={lm.id}
                        type="button"
                        onClick={() => onSelectLandmark(lm)}
                        className={`rounded-lg border px-2.5 py-2 text-left transition ${
                          isActive
                            ? 'border-amber-400/50 bg-amber-400/12'
                            : 'border-white/5 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                              isActive
                                ? 'bg-amber-400 text-zinc-950'
                                : 'bg-white/10 text-zinc-200'
                            }`}
                          >
                            {lm.index}
                          </span>
                          <span className="text-xs font-medium text-zinc-100">
                            {lm.names[language]}
                          </span>
                        </div>
                        {language !== 'la' && (
                          <p className="mt-0.5 pl-6 text-[10px] italic text-zinc-500">
                            {lm.names.la}
                          </p>
                        )}
                        {isActive && (
                          <p className="mt-1.5 pl-6 text-[11px] leading-relaxed text-zinc-300">
                            {lm.description[proseLang]}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {relatedItems.length > 0 && (
              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  {t.relatedStructuresLabel}
                </h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {relatedItems.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectRelated(rel)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
                    >
                      <span>{rel.names[language]}</span>
                      <ArrowUpRight className="h-3 w-3 text-zinc-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
    </div>
  );

  if (embedded) return panel;

  return (
    <aside className="pointer-events-none fixed inset-x-3 bottom-3 z-20 lg:inset-x-auto lg:bottom-auto lg:right-4 lg:top-20 lg:w-84">
      {panel}
    </aside>
  );
}
