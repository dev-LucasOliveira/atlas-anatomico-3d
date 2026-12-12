import { ArrowUpRight, ChevronDown, ChevronUp, Focus, Layers, MapPin, X } from 'lucide-react';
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

  const proseLang = language === 'en' ? 'en' : 'pt';

  if (!structure) {
    return (
      <aside className="pointer-events-none fixed bottom-20 right-3 z-20 hidden w-80 lg:block lg:top-28 lg:bottom-auto">
        <div className="pointer-events-auto rounded-2xl border border-slate-700/70 bg-slate-900/85 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2 text-cyan-300">
            <Layers className="h-4 w-4" />
            <h2 className="text-sm font-semibold">{t.selectPromptTitle}</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">{t.selectPromptBody}</p>
        </div>
      </aside>
    );
  }

  const relatedItems = structure.connections
    .map((id) => catalogById[id])
    .filter(Boolean);

  const primaryName = structure.names[language];
  const showLatin = showLatinSubtitle && language !== 'la' && structure.names.la !== primaryName;

  return (
    <aside className="pointer-events-none fixed inset-x-3 bottom-3 z-20 lg:inset-x-auto lg:bottom-auto lg:right-4 lg:top-28 lg:w-88">
      <div className="pointer-events-auto flex flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/92 shadow-2xl backdrop-blur-lg">
        {/* Cabeçalho (funciona como alça retrátil no celular/tablet) */}
        <div className="flex items-start justify-between gap-2 border-b border-slate-800 p-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                {t.systems[structure.system]}
              </span>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                {t.regions[structure.region]}
              </span>
            </div>
            <h2 className="mt-1.5 text-base font-bold leading-snug text-white">{primaryName}</h2>
            {showLatin && (
              <p className="text-xs italic text-slate-400">
                {t.latinNameLabel}: {structure.names.la}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMobileExpanded((prev) => !prev)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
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
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Corpo com detalhes anatômicos */}
        <div
          className={`custom-scrollbar overflow-y-auto px-3.5 pb-3.5 pt-3 transition-all ${
            mobileExpanded ? 'max-h-[38dvh] lg:max-h-[calc(100dvh-13rem)]' : 'hidden lg:block'
          }`}
        >
          <button
            type="button"
            onClick={onToggleIsolate}
            className={`mb-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              isIsolated
                ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                : 'border border-cyan-500/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
            }`}
          >
            <Focus className="h-3.5 w-3.5" />
            <span>{isIsolated ? t.exitIsolateButton : t.isolateButton}</span>
          </button>

          <div className="space-y-3">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t.summaryLabel}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {structure.summary[proseLang]}
              </p>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t.functionLabel}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {structure.functionText[proseLang]}
              </p>
            </div>

            {landmarks && landmarks.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-amber-300">
                    <MapPin className="h-3.5 w-3.5" />
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider">
                      {t.landmarksTitle} ({landmarks.length})
                    </h3>
                  </div>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[10px] text-slate-300">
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
                            ? 'border-amber-400/70 bg-amber-500/15'
                            : 'border-slate-800 bg-slate-900/70 hover:border-cyan-500/40'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                              isActive
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-800 text-cyan-300'
                            }`}
                          >
                            {lm.index}
                          </span>
                          <span className="text-xs font-semibold text-slate-100">
                            {lm.names[language]}
                          </span>
                        </div>
                        {language !== 'la' && (
                          <p className="mt-0.5 pl-6 text-[10px] italic text-slate-400">
                            {lm.names.la}
                          </p>
                        )}
                        {isActive && (
                          <p className="mt-1.5 pl-6 text-[11px] leading-relaxed text-slate-200">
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
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {t.relatedStructuresLabel}
                </h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {relatedItems.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectRelated(rel)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
                    >
                      <span>{rel.names[language]}</span>
                      <ArrowUpRight className="h-3 w-3 text-cyan-400" />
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
