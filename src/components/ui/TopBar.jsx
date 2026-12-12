import { Globe, Layers, Search, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { translations } from '../../i18n/translations';

const SYSTEM_DOT_COLOR = {
  skeletal: 'bg-amber-200',
  muscular: 'bg-rose-400',
  vascular: 'bg-red-500',
  organs: 'bg-pink-400',
};

const SECTION_ITEMS = [
  { id: 'bones', dot: 'bg-amber-200', requiredGlb: 'skeletal' },
  { id: 'muscles', dot: 'bg-rose-400', requiredGlb: 'muscular' },
  { id: 'vessels', dot: 'bg-red-500', requiredGlb: 'vascular' },
  { id: 'organs', dot: 'bg-pink-400', requiredGlb: 'organs' },
  { id: 'full', dot: 'bg-cyan-400', requiredGlb: null },
];

function normalizeSearchText(text) {
  return (text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function TopBar({
  language,
  showLatinSubtitle,
  catalog,
  activeSection,
  availableGlbs,
  onSelectSection,
  onChangeLanguage,
  onToggleLatinSubtitle,
  onSelectStructure,
  onToggleMobileLayers,
  mobileLayersOpen,
}) {
  const t = translations[language];
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);
  const anyGlbLoaded = Object.values(availableGlbs).some(Boolean);

  const results = useMemo(() => {
    const q = normalizeSearchText(query.trim());
    if (!q) return [];
    return catalog
      .filter(
        (item) =>
          normalizeSearchText(item.names.pt).includes(q) ||
          normalizeSearchText(item.names.en).includes(q) ||
          normalizeSearchText(item.names.la).includes(q),
      )
      .slice(0, 12);
  }, [catalog, query]);

  const handlePick = (item) => {
    onSelectStructure(item);
    setQuery('');
    setFocused(false);
    inputRef.current?.blur();
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Marca + Botão de camadas no mobile/tablet */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-slate-700/70 bg-slate-900/85 px-3 py-2 shadow-xl backdrop-blur-md">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40">
            <span className="text-sm font-bold">3D</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-semibold leading-tight text-slate-100">{t.appTitle}</h1>
            <p className="text-[11px] text-slate-400">{t.structuresCount(catalog.length)}</p>
          </div>
          <button
            type="button"
            onClick={onToggleMobileLayers}
            aria-label={t.layersTitle}
            className={`ml-1 flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition lg:hidden ${
              mobileLayersOpen
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">{t.layersTitle.split(' ')[0]}</span>
          </button>
        </div>

        {/* Barra de busca central */}
        <div className="pointer-events-auto relative order-3 w-full sm:order-2 sm:max-w-sm sm:flex-1 md:max-w-md">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-700/70 bg-slate-900/85 px-3 py-2 shadow-xl backdrop-blur-md focus-within:border-cyan-400/70">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 160)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-lg p-0.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {focused && query.trim().length > 0 && (
            <div className="custom-scrollbar absolute left-0 right-0 top-full mt-1.5 max-h-72 overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900/95 p-1.5 shadow-2xl backdrop-blur-lg">
              {results.length === 0 ? (
                <p className="px-3 py-3 text-center text-xs text-slate-400">{t.noResults}</p>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handlePick(item);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-slate-800/90"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${SYSTEM_DOT_COLOR[item.system]}`}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-100">
                          {item.names[language]}
                        </p>
                        <p className="truncate text-[11px] italic text-slate-400">
                          {item.names.la}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                      {t.systems[item.system].split(' ')[0]}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Seletor de idioma na Web */}
        <div className="pointer-events-auto order-2 flex items-center gap-1.5 rounded-2xl border border-slate-700/70 bg-slate-900/85 p-1.5 shadow-xl backdrop-blur-md sm:order-3">
          <Globe className="ml-1.5 h-3.5 w-3.5 text-cyan-400" />
          {['pt', 'en', 'la'].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onChangeLanguage(lang)}
              className={`rounded-xl px-2.5 py-1 text-xs font-semibold uppercase transition ${
                language === lang
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
              title={t.languageNames[lang]}
            >
              {lang}
            </button>
          ))}
          {language !== 'la' && (
            <button
              type="button"
              onClick={onToggleLatinSubtitle}
              title={t.showLatinSublabel}
              className={`hidden rounded-xl border px-2 py-1 text-[11px] font-medium transition sm:inline-flex ${
                showLatinSubtitle
                  ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              +LA
            </button>
          )}
        </div>
      </div>

      {/* 4 Seções Rápidas: Só Ossos | Só Músculos | Veias e Artérias | Tudo (sem pele) */}
      <div className="flex justify-center">
        <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-slate-700/70 bg-slate-900/85 p-1 shadow-xl backdrop-blur-md">
          {SECTION_ITEMS.map(({ id, dot, requiredGlb }) => {
            const isSelected = activeSection === id;
            const isMissing = anyGlbLoaded && requiredGlb && !availableGlbs[requiredGlb];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : isMissing
                      ? 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                      : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${isSelected ? 'bg-slate-950' : dot} ${
                    isMissing ? 'opacity-45' : ''
                  }`}
                />
                <span>{t.viewSections[id]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
