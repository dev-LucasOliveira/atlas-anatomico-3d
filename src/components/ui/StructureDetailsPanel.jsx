import { ArrowUpRight, ChevronDown, ChevronUp, Focus, MapPin, X } from 'lucide-react';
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
  onToggleIsolate,
  onToggleLandmarks,
  onSelectLandmark,
  onClearSelection,
  onSelectRelated,
}) {
  const t = translations[language];
  const [mobileExpanded, setMobileExpanded] = useState(true);

  if (!structure) return null;

  const proseLang = language === 'en' ? 'en' : 'pt';
  const relatedItems = structure.connections.map((id) => catalogById[id]).filter(Boolean);
  const primaryName = structure.names[language];
  const showLatin = showLatinSubtitle && language !== 'la' && structure.names.la !== primaryName;

  return (
    <aside className="pointer-events-none fixed inset-x-3 bottom-3 z-20 lg:inset-x-auto lg:bottom-auto lg:right-4 lg:top-20 lg:w-84">
      <div className="pointer-events-auto flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/88 shadow-2xl shadow-black/55 backdrop-blur-xl">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-2 border-b border-white/8 p-3.5">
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
        </div>

        {/* Conteúdo */}
        <div
          className={`custom-scrollbar overflow-y-auto px-3.5 pb-3.5 pt-3 transition-all ${
            mobileExpanded ? 'max-h-[38dvh] lg:max-h-[calc(100dvh-11rem)]' : 'hidden lg:block'
          }`}
        >
          <button
            type="button"
            onClick={onToggleIsolate}
            className={`mb-3.5 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
              isIsolated
                ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                : 'border border-white/12 bg-white/[0.06] text-zinc-100 hover:bg-white/12'
            }`}
          >
            <Focus className="h-3.5 w-3.5" />
            <span>{isIsolated ? t.exitIsolateButton : t.isolateButton}</span>
          </button>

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

                <div className="mt-2 flex flex-col gap-1.5">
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
    </aside>
  );
}
