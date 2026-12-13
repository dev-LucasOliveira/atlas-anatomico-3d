import { Check, Info, Layers, Microscope, Search, User, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { translations } from '../../i18n/translations';

const SYSTEM_DOT_COLOR = {
  skeletal: 'bg-stone-300',
  muscular: 'bg-rose-400',
  vascular: 'bg-red-500',
  nervous: 'bg-yellow-300',
  organs: 'bg-amber-400',
};

const SECTION_ITEMS = [
  { id: 'bones', dot: 'bg-stone-300', requiredGlb: 'skeletal' },
  { id: 'muscles', dot: 'bg-rose-400', requiredGlb: 'muscular' },
  { id: 'vessels', dot: 'bg-red-500', requiredGlb: 'vascular' },
  { id: 'nervous', dot: 'bg-yellow-300', requiredGlb: 'nervous' },
  { id: 'organs', dot: 'bg-amber-400', requiredGlb: 'organs' },
];

function normalizeSearchText(text) {
  return (text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function TopBar({
  appMode = 'whole_body',
  quizActive = false,
  language,
  showLatinSubtitle,
  catalog,
  activeSection,
  visibleSystemsCount = 1,
  layersPanelOpen = false,
  availableGlbs,
  onChangeAppMode,
  onSelectSection,
  onToggleLayersPanel,
  onChangeLanguage,
  onToggleLatinSubtitle,
  onSelectStructure,
  onOpenInfo,
}) {
  const t = translations.pt;
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const activeOptionRef = useRef(null);
  const langMenuRef = useRef(null);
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

  const listOpen = focused && query.trim().length > 0;
  const highlightedIndex = Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    activeOptionRef.current?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, listOpen]);

  useEffect(() => {
    if (!langMenuOpen) return undefined;
    const handlePointerDown = (event) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  const handleSearchKeyDown = (event) => {
    // Não interfere na composição de texto (IME / acentos)
    if (event.nativeEvent.isComposing) return;

    if (event.key === 'Escape') {
      if (query) setQuery('');
      else inputRef.current?.blur();
      setActiveIndex(0);
      return;
    }

    if (!listOpen || results.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((highlightedIndex + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((highlightedIndex - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      handlePick(results[highlightedIndex]);
    }
  };

  const handlePick = (item) => {
    onSelectStructure(item);
    setQuery('');
    setFocused(false);
    inputRef.current?.blur();
  };

  const isWholeBody = appMode === 'whole_body';
  const showWholeBodyControls = isWholeBody && !quizActive;

  const modeSwitcher = onChangeAppMode ? (
    <div
      role="tablist"
      aria-label="Modo de visualização"
      className="pointer-events-auto inline-flex h-9 shrink-0 items-center gap-0.5 rounded-full border border-white/12 bg-zinc-900/95 p-0.5 shadow-lg"
    >
      <button
        type="button"
        role="tab"
        aria-selected={isWholeBody}
        onClick={() => onChangeAppMode('whole_body')}
        className={`flex h-full items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition sm:px-3 ${
          isWholeBody
            ? 'border-white/15 bg-white/12 text-white'
            : 'border-transparent text-zinc-400 hover:bg-white/6 hover:text-zinc-200'
        }`}
      >
        <User className="h-3.5 w-3.5 shrink-0" />
        <span>Corpo Inteiro</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!isWholeBody}
        onClick={() => onChangeAppMode('lab')}
        className={`flex h-full items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition sm:px-3 ${
          !isWholeBody
            ? 'border-white/15 bg-white/12 text-white'
            : 'border-transparent text-zinc-400 hover:bg-white/6 hover:text-zinc-200'
        }`}
      >
        <Microscope className="h-3.5 w-3.5 shrink-0" />
        <span>Laboratório</span>
      </button>
    </div>
  ) : (
    <div className="hidden md:block" aria-hidden="true" />
  );

  const searchBox = showWholeBodyControls ? (
    <div className="pointer-events-auto relative min-w-0 flex-1 md:w-full">
      <div className="flex h-9 items-center gap-2 rounded-full border border-white/12 bg-zinc-900/95 px-3 shadow-lg transition focus-within:border-white/30 focus-within:bg-zinc-900">
        <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => {
            setFocused(true);
            setLangMenuOpen(false);
          }}
          onBlur={() => setTimeout(() => setFocused(false), 160)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleSearchKeyDown}
          role="combobox"
          aria-label={t.searchPlaceholder}
          aria-autocomplete="list"
          aria-expanded={listOpen}
          aria-controls="search-results"
          aria-activedescendant={
            listOpen && results.length > 0 ? `search-option-${highlightedIndex}` : undefined
          }
          placeholder={t.searchPlaceholder}
          className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none sm:text-xs"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t.clearSelection}
            className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {listOpen && (
        <div
          id="search-results"
          role="listbox"
          className="custom-scrollbar absolute left-0 right-0 top-full z-40 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-white/12 bg-zinc-900/98 p-1.5 shadow-2xl"
        >
          {results.length === 0 ? (
            <p className="px-3 py-3 text-center text-xs text-zinc-400">{t.noResults}</p>
          ) : (
            results.map((item, index) => (
              <button
                key={item.id}
                id={`search-option-${index}`}
                ref={index === highlightedIndex ? activeOptionRef : null}
                type="button"
                role="option"
                aria-selected={index === highlightedIndex}
                tabIndex={-1}
                onMouseMove={() => setActiveIndex(index)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handlePick(item);
                }}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition ${
                  index === highlightedIndex ? 'bg-white/10' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${SYSTEM_DOT_COLOR[item.system]}`}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-100">
                      {item.names[language]}
                    </p>
                    <p className="truncate text-[11px] italic text-zinc-400">
                      {item.names.la}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-white/6 px-2 py-0.5 text-[10px] text-zinc-300">
                  {t.systems[item.system]}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  ) : (
    <div className="hidden md:block" aria-hidden="true" />
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-1.5 px-3 pb-1 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-4 sm:pt-2.5">
      {/* Linha 1: Alternância Corpo Inteiro / Laboratório + Busca (desktop) + Idioma + Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 md:grid md:grid-cols-[1fr_minmax(0,26rem)_1fr] md:items-center">
        <div className="flex items-center justify-start">{modeSwitcher}</div>

        {/* Busca no desktop (no centro) */}
        <div className="hidden md:block">{searchBox}</div>

        {/* Direita: seletor minimalista de idioma (somente texto) + info */}
        <div className="pointer-events-auto relative flex shrink-0 items-center justify-end gap-1.5">
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-expanded={langMenuOpen}
              aria-haspopup="menu"
              aria-label={t.languageNames[language]}
              className={`flex h-9 items-center gap-1 rounded-full border px-3 text-xs font-semibold uppercase tracking-wide shadow-lg transition ${
                langMenuOpen
                  ? 'border-white/20 bg-white/12 text-white'
                  : 'border-white/12 bg-zinc-900/95 text-zinc-200 hover:border-white/25 hover:text-white'
              }`}
            >
              <span>{language}</span>
              <span aria-hidden="true" className="text-[10px] leading-none text-zinc-400">
                ▾
              </span>
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-40 mt-2 w-56 rounded-2xl border border-white/12 bg-zinc-900/98 p-1.5 shadow-2xl"
              >
                <div className="flex flex-col gap-0.5">
                  {[
                    { code: 'pt', label: 'Português (PT)' },
                    { code: 'en', label: 'English (EN)' },
                    { code: 'la', label: 'Latim (LA)' },
                  ].map(({ code, label }) => {
                    const isSelected = language === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        onClick={() => {
                          onChangeLanguage(code);
                          setLangMenuOpen(false);
                        }}
                        className={`flex min-h-[34px] w-full items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-xs font-medium transition ${
                          isSelected
                            ? 'border-white/15 bg-white/12 text-white'
                            : 'border-transparent text-zinc-300 hover:bg-white/6 hover:text-white'
                        }`}
                      >
                        <span>{label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-zinc-200" />}
                      </button>
                    );
                  })}
                </div>

                {language !== 'la' && (
                  <>
                    <div className="my-1.5 border-t border-white/10" />
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showLatinSubtitle}
                      onClick={onToggleLatinSubtitle}
                      className="flex min-h-[34px] w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs text-zinc-300 transition hover:bg-white/6 hover:text-white"
                    >
                      <span>{t.showLatinSublabel}</span>
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition ${
                          showLatinSubtitle
                            ? 'border-white/25 bg-white/25'
                            : 'border-white/12 bg-white/6'
                        }`}
                      >
                        <span
                          className={`inline-block h-2.5 w-2.5 rounded-full bg-white transition-transform ${
                            showLatinSubtitle ? 'translate-x-3.5' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenInfo}
            title={t.infoModalTitle}
            aria-label={t.infoModalTitle}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-zinc-900/95 text-zinc-300 shadow-lg transition hover:border-white/25 hover:text-white"
          >
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Busca no celular/tablet (apenas Corpo Inteiro fora do quiz ativo) */}
      {showWholeBodyControls && <div className="md:hidden">{searchBox}</div>}

      {/* Linha 2: 5 Seções anatômicas (apenas Corpo Inteiro fora do quiz ativo) */}
      {showWholeBodyControls && (
        <div className="flex justify-center">
          <div className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-white/12 bg-zinc-900/95 p-0.5 shadow-lg">
            {SECTION_ITEMS.map(({ id, dot, requiredGlb }) => {
              const isSelected = activeSection === id;
              const isMissing = anyGlbLoaded && requiredGlb && !availableGlbs[requiredGlb];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectSection(id)}
                  className={`flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition sm:px-3 ${
                    isSelected
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : isMissing
                        ? 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
                        : 'text-zinc-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-zinc-950' : dot} ${
                      isMissing ? 'opacity-40' : ''
                    }`}
                  />
                  <span>{t.viewSections[id]}</span>
                </button>
              );
            })}
            {onToggleLayersPanel && (
              <>
                <span className="mx-0.5 h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onToggleLayersPanel}
                  aria-pressed={layersPanelOpen}
                  title="Combinar múltiplos sistemas e ajustar opacidade"
                  className={`flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:px-3 ${
                    layersPanelOpen || visibleSystemsCount > 1
                      ? 'border-white/15 bg-white/12 text-white'
                      : 'border-transparent text-zinc-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.layersCombineLabel}</span>
                  {visibleSystemsCount > 1 && (
                    <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-100">
                      {visibleSystemsCount}
                    </span>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
