import { ArrowRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getLabRegionLabel,
  getSpecimenSubtitle,
  getSpecimenTitle,
  getSpecimenType,
  LAB_REGIONS,
  LAB_SPECIMENS,
  searchLabSpecimens,
} from '../../data/labSpecimens';

const LAB_COPY = {
  pt: {
    ariaCatalog: 'Catálogo do Laboratório Anatômico',
    heading: 'Laboratório',
    count: (n) => `${n} ${n === 1 ? 'peça' : 'peças'}`,
    searchAria: 'Buscar peças ou estruturas do laboratório',
    searchPlaceholder: 'Buscar peça, região ou estrutura...',
    clearSearch: 'Limpar busca',
    filterAria: 'Filtrar peças por região anatômica',
    emptyTitle: 'Nenhuma peça encontrada.',
    emptyHint: 'Tente outro termo anatômico ou limpe o filtro ativo.',
    clearFilters: 'Limpar filtros',
    matchedStructures: 'Estruturas encontradas',
    structuresCount: (n) => `${n} ${n === 1 ? 'estrutura' : 'estruturas'}`,
  },
  en: {
    ariaCatalog: 'Anatomical Laboratory Catalog',
    heading: 'Laboratory',
    count: (n) => `${n} ${n === 1 ? 'specimen' : 'specimens'}`,
    searchAria: 'Search laboratory specimens or structures',
    searchPlaceholder: 'Search specimen, region, or structure...',
    clearSearch: 'Clear search',
    filterAria: 'Filter specimens by anatomical region',
    emptyTitle: 'No specimens found.',
    emptyHint: 'Try another anatomical term or clear the active filter.',
    clearFilters: 'Clear filters',
    matchedStructures: 'Matching structures',
    structuresCount: (n) => `${n} ${n === 1 ? 'structure' : 'structures'}`,
  },
  la: {
    ariaCatalog: 'Catalogus Laboratorii Anatomici',
    heading: 'Laboratorium',
    count: (n) => `${n} ${n === 1 ? 'specimen' : 'specimina'}`,
    searchAria: 'Quaere specimina vel structuras',
    searchPlaceholder: 'Quaere specimen, regionem vel structuram...',
    clearSearch: 'Purgare',
    filterAria: 'Filtrare specimina per regionem',
    emptyTitle: 'Nullum specimen inventum est.',
    emptyHint: 'Tempta alium terminum anatomicum.',
    clearFilters: 'Purgare filtra',
    matchedStructures: 'Structurae inventae',
    structuresCount: (n) => `${n} ${n === 1 ? 'structura' : 'structurae'}`,
  },
};

function SpecimenPreview({ specimen, language }) {
  const [imgFailed, setImgFailed] = useState(false);
  const title = getSpecimenTitle(specimen, language);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/8 bg-[#111317]">
      {specimen.thumbnail && !imgFailed ? (
        <img
          src={specimen.thumbnail}
          alt={title}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center px-6 text-center">
          <span className="text-[11px] font-medium uppercase tracking-widest text-zinc-600">
            {getLabRegionLabel(specimen.region, language)}
          </span>
        </div>
      )}
    </div>
  );
}

export function LabCatalog({ specimens = LAB_SPECIMENS, language = 'pt', onOpenSpecimen }) {
  const copy = LAB_COPY[language] ?? LAB_COPY.pt;
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');

  const regionCounts = useMemo(() => {
    const counts = Object.fromEntries(LAB_REGIONS.map((r) => [r.id, 0]));
    counts.all = specimens.length;
    for (const specimen of specimens) {
      if (counts[specimen.region] !== undefined) {
        counts[specimen.region] += 1;
      }
    }
    return counts;
  }, [specimens]);

  // Exibe apenas 'all' e regiões que possuem pelo menos 1 peça cadastrada
  const populatedRegions = useMemo(
    () => LAB_REGIONS.filter((region) => region.id === 'all' || (regionCounts[region.id] ?? 0) > 0),
    [regionCounts],
  );

  const effectiveRegion =
    selectedRegion === 'all' || (regionCounts[selectedRegion] ?? 0) > 0 ? selectedRegion : 'all';

  const filteredResults = useMemo(
    () => searchLabSpecimens(specimens, { query, region: effectiveRegion }),
    [query, effectiveRegion, specimens],
  );

  const hasActiveFilters = query.trim().length > 0 || effectiveRegion !== 'all';

  return (
    <section
      aria-label={copy.ariaCatalog}
      className="custom-scrollbar fixed inset-0 z-20 overflow-y-auto bg-[#0d0f13] px-4 pb-16 pt-[max(4.75rem,calc(env(safe-area-inset-top)+4rem))] sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Cabeçalho enxuto em 1 linha: título + contador + busca */}
        <div className="mb-5 flex flex-col gap-3 border-b border-white/8 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline gap-3">
            <h1 className="text-xl font-medium tracking-tight text-zinc-100 sm:text-2xl">
              {copy.heading}
            </h1>
            <span className="text-xs text-zinc-500">{copy.count(filteredResults.length)}</span>
          </div>

          <div className="flex h-9 w-full items-center gap-2 rounded-full border border-white/10 bg-zinc-900/90 px-3.5 transition focus-within:border-white/25 focus-within:bg-zinc-900 sm:w-80">
            <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={copy.searchAria}
              placeholder={copy.searchPlaceholder}
              className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={copy.clearSearch}
                className="flex h-5 w-5 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filtros de região (somente regiões populadas) */}
        <div
          role="tablist"
          aria-label={copy.filterAria}
          className="no-scrollbar mb-6 flex items-center gap-1.5 overflow-x-auto pb-0.5"
        >
          {populatedRegions.map((region) => {
            const active = effectiveRegion === region.id;
            const count = regionCounts[region.id] ?? 0;
            return (
              <button
                key={region.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedRegion(region.id)}
                className={`flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-white bg-white text-zinc-950'
                    : 'border-white/10 bg-zinc-900/70 text-zinc-400 hover:border-white/20 hover:text-zinc-100'
                }`}
              >
                <span>{getLabRegionLabel(region.id, language)}</span>
                <span className={`text-[11px] ${active ? 'text-zinc-600' : 'text-zinc-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid de cards */}
        {filteredResults.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-zinc-900/50 px-6 py-16 text-center">
            <p className="text-sm font-medium text-zinc-200">{copy.emptyTitle}</p>
            <p className="mt-1 text-xs text-zinc-500">{copy.emptyHint}</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedRegion('all');
                }}
                className="mt-4 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15 hover:text-white"
              >
                {copy.clearFilters}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredResults.map(({ specimen, matchedPins }) => {
              const title = getSpecimenTitle(specimen, language);
              const subtitle = getSpecimenSubtitle(specimen, language);
              const regionLabel = getLabRegionLabel(specimen.region, language);
              const typeLabel = getSpecimenType(specimen, language);
              const metaLine = [regionLabel, typeLabel].filter(Boolean).join(' · ');
              const pinCount = specimen.pins?.length ?? 0;

              return (
                <article
                  key={specimen.id}
                  onClick={() => onOpenSpecimen(specimen.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenSpecimen(specimen.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#13161b] text-left transition hover:border-white/25 focus:outline-none focus:ring-1 focus:ring-white/30"
                >
                  <SpecimenPreview specimen={specimen} language={language} />

                  <div className="flex flex-1 flex-col p-4">
                    {metaLine && (
                      <p className="mb-1.5 truncate text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                        {metaLine}
                      </p>
                    )}

                    <h2 className="text-[15px] font-medium leading-snug text-zinc-100 transition group-hover:text-white">
                      {title}
                    </h2>

                    {subtitle && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                        {subtitle}
                      </p>
                    )}

                    {matchedPins.length > 0 && (
                      <div className="mt-3 rounded-xl border border-white/8 bg-white/[0.03] p-2">
                        <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                          {copy.matchedStructures}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {matchedPins.slice(0, 4).map((pin) => (
                            <span
                              key={pin.id}
                              className="rounded-md border border-white/8 bg-zinc-950/70 px-1.5 py-0.5 text-[11px] text-zinc-200"
                            >
                              #{pin.number} {pin.names[language] ?? pin.names.pt}
                            </span>
                          ))}
                          {matchedPins.length > 4 && (
                            <span className="px-1 py-0.5 text-[10px] text-zinc-500">
                              +{matchedPins.length - 4}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Rodapé discreto */}
                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between border-t border-white/5 pt-3 text-[11px] text-zinc-400">
                        <span>{copy.structuresCount(pinCount)}</span>
                        <div className="flex items-center gap-2 text-zinc-500">
                          {specimen.credits?.license && (
                            <span className="text-[10px]">{specimen.credits.license}</span>
                          )}
                          <ArrowRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-zinc-200" />
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
