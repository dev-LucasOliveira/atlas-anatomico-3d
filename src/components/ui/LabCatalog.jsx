import {
  Activity,
  ArrowUpRight,
  Bone,
  Brain,
  Heart,
  Layers,
  MapPin,
  Microscope,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getLabRegionLabel,
  getSpecimenTitle,
  LAB_REGIONS,
  LAB_SPECIMENS,
  searchLabSpecimens,
} from '../../data/labSpecimens';

const REGION_VISUALS = {
  head_neck: {
    icon: Microscope,
    accent: 'text-amber-300',
    glow: 'from-amber-400/18 via-amber-300/6 to-transparent',
    ring: 'border-amber-300/20 bg-amber-300/10',
  },
  neuro: {
    icon: Brain,
    accent: 'text-sky-300',
    glow: 'from-sky-400/18 via-indigo-400/6 to-transparent',
    ring: 'border-sky-300/20 bg-sky-300/10',
  },
  thorax_heart: {
    icon: Heart,
    accent: 'text-rose-300',
    glow: 'from-rose-400/18 via-rose-400/6 to-transparent',
    ring: 'border-rose-300/20 bg-rose-300/10',
  },
  abdomen_pelvis: {
    icon: Activity,
    accent: 'text-emerald-300',
    glow: 'from-emerald-400/18 via-emerald-400/6 to-transparent',
    ring: 'border-emerald-300/20 bg-emerald-300/10',
  },
  limbs: {
    icon: Bone,
    accent: 'text-stone-300',
    glow: 'from-stone-300/15 via-stone-300/5 to-transparent',
    ring: 'border-stone-300/20 bg-stone-300/10',
  },
};

function SpecimenPreview({ specimen, language }) {
  const [imgFailed, setImgFailed] = useState(false);
  const visual = REGION_VISUALS[specimen.region] ?? {
    icon: Layers,
    accent: 'text-amber-300',
    glow: 'from-amber-400/15 via-zinc-700/10 to-transparent',
    ring: 'border-white/15 bg-white/8',
  };
  const Icon = visual.icon;
  const title = getSpecimenTitle(specimen, language);

  if (specimen.thumbnail && !imgFailed) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/8 bg-zinc-950">
        <img
          src={specimen.thumbnail}
          alt={title}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
        <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-zinc-950/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-zinc-200">
          3D HD
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden border-b border-white/8 bg-[#12151c]">
      <div
        className={`pointer-events-none absolute inset-0 bg-radial bg-gradient-to-br ${visual.glow}`}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.22) 1px, transparent 0)',
          backgroundSize: '20px 20px',
        }}
      />
      <div
        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border shadow-xl transition duration-300 group-hover:scale-105 ${visual.ring}`}
      >
        <Icon className={`h-7 w-7 ${visual.accent}`} />
      </div>
      <span className="relative mt-3 text-[11px] font-medium tracking-wide text-zinc-400">
        Modelo 3D interativo · {specimen.type}
      </span>
      <span className="absolute right-3 top-3 rounded-full border border-white/12 bg-zinc-950/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-300">
        3D HD
      </span>
    </div>
  );
}

export function LabCatalog({ specimens = LAB_SPECIMENS, language = 'pt', onOpenSpecimen }) {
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

  const filteredResults = useMemo(
    () => searchLabSpecimens(specimens, { query, region: selectedRegion }),
    [query, selectedRegion, specimens],
  );

  const hasActiveFilters = query.trim().length > 0 || selectedRegion !== 'all';

  return (
    <section
      aria-label="Catálogo de Peças de Laboratório"
      className="custom-scrollbar fixed inset-0 z-20 overflow-y-auto bg-[#0d0f13] px-4 pb-16 pt-[max(5rem,calc(env(safe-area-inset-top)+4.25rem))] sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Cabeçalho */}
        <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              <Microscope className="h-3.5 w-3.5" />
              <span>Laboratório Anatômico 3D</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              Peças de Laboratório
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-400">
              Peças de bancada e dissecção em alta definição com pins numerados, modo prova e
              suporte do Tutor IA. Carregadas sob demanda ao abrir.
            </p>
          </div>
          <div className="shrink-0 text-xs text-zinc-400">
            <span className="font-semibold text-zinc-200">{filteredResults.length}</span>{' '}
            {filteredResults.length === 1 ? 'peça encontrada' : 'peças encontradas'}
          </div>
        </div>

        {/* Barra de busca inteligente + Filtros por região */}
        <div className="mb-7 space-y-3">
          <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-white/12 bg-zinc-900/95 px-4 shadow-lg transition focus-within:border-amber-300/45 focus-within:bg-zinc-900">
            <Search className="h-4 w-4 shrink-0 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar peças ou estruturas do laboratório"
              placeholder="Buscar peça, região ou estrutura (ex.: seio frontal, sulco calcarino, ponte)..."
              className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
                className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filtrar peças por região anatômica"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {LAB_REGIONS.map((region) => {
              const active = selectedRegion === region.id;
              const count = regionCounts[region.id] ?? 0;
              return (
                <button
                  key={region.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedRegion(region.id)}
                  className={`flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-white bg-white text-zinc-950 shadow-sm'
                      : 'border-white/10 bg-zinc-900/90 text-zinc-300 hover:border-white/25 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span>{region.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      active ? 'bg-zinc-950/15 text-zinc-950' : 'bg-white/8 text-zinc-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid de cards */}
        {filteredResults.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-zinc-900/60 px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-zinc-950 text-zinc-400">
              <Microscope className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-zinc-200">
              Nenhuma peça encontrada para este filtro.
            </p>
            <p className="mt-1 max-w-md text-xs text-zinc-400">
              Tente buscar por outro termo anatômico ou selecione outra região. Novas peças 3D
              podem ser cadastradas facilmente em <code className="text-zinc-300">labSpecimens.js</code>.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedRegion('all');
                }}
                className="mt-4 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-xs font-semibold text-zinc-100 transition hover:bg-white/15"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredResults.map(({ specimen, matchedPins }) => {
              const title = getSpecimenTitle(specimen, language);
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
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/90 text-left shadow-xl transition hover:-translate-y-0.5 hover:border-amber-300/45 hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-amber-300/60"
                >
                  <SpecimenPreview specimen={specimen} language={language} />

                  <div className="flex flex-1 flex-col p-4">
                    {/* Tags de região e tipo */}
                    <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-white/10 bg-white/6 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200">
                        {getLabRegionLabel(specimen.region)}
                      </span>
                      {specimen.type && (
                        <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                          {specimen.type}
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-semibold text-zinc-50 transition group-hover:text-amber-200">
                      {title}
                    </h2>
                    {specimen.subtitle && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                        {specimen.subtitle}
                      </p>
                    )}

                    {/* Correspondências de estruturas encontradas na busca */}
                    {matchedPins.length > 0 && (
                      <div className="mt-3 rounded-xl border border-amber-300/20 bg-amber-300/8 p-2">
                        <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                          <Sparkles className="h-3 w-3" />
                          <span>Estruturas encontradas</span>
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {matchedPins.slice(0, 4).map((pin) => (
                            <span
                              key={pin.id}
                              className="rounded-md bg-zinc-950/75 px-1.5 py-0.5 text-[11px] text-amber-100"
                            >
                              #{pin.number} {pin.names[language] ?? pin.names.pt}
                            </span>
                          ))}
                          {matchedPins.length > 4 && (
                            <span className="px-1 py-0.5 text-[10px] text-amber-200/80">
                              +{matchedPins.length - 4}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Rodapé do card */}
                    <div className="mt-auto pt-4">
                      <div className="mb-3 flex items-center justify-between border-t border-white/8 pt-3 text-[11px] text-zinc-400">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-300">
                          <MapPin className="h-3.5 w-3.5 text-amber-300" />
                          <span>
                            {pinCount}{' '}
                            {pinCount === 1 ? 'estrutura mapeada' : 'estruturas mapeadas'}
                          </span>
                        </span>
                        {specimen.credits?.license && (
                          <span className="truncate text-[10px] text-zinc-500">
                            {specimen.credits.license}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/8 px-3 py-2 text-xs font-semibold text-zinc-100 transition group-hover:border-amber-300/60 group-hover:bg-amber-300 group-hover:text-zinc-950">
                        <span>Abrir em 3D</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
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
