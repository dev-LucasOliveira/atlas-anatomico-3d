import { Globe, Info, Layers, Search, Sparkles, Target, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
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
  language,
  showLatinSubtitle,
  catalog,
  activeSection,
  availableGlbs,
  layersOpen,
  onSelectSection,
  onChangeLanguage,
  onToggleLatinSubtitle,
  onSelectStructure,
  onToggleLayers,
  onOpenInfo,
  quizActive,
  onToggleQuiz,
  aiTutorOpen,
  onOpenAiTutor,
}) {
  const t = translations.pt;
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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2.5 p-3 sm:p-4">
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        {/* Esquerda: botão limpo de Camadas (sem card pesado de logo/contador) */}
        <button
          type="button"
          onClick={onToggleLayers}
          aria-label={t.layersTitle}
          className={`pointer-events-auto flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium shadow-lg transition ${
            layersOpen
              ? 'border-white/30 bg-white text-zinc-950'
              : 'border-white/10 bg-zinc-900/94 text-zinc-200 hover:border-white/20 hover:bg-zinc-800 hover:text-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>{t.layersTitle}</span>
        </button>

        {/* Centro: barra de busca limpa */}
        <div className="pointer-events-auto relative order-3 w-full sm:absolute sm:left-1/2 sm:order-2 sm:w-[min(28rem,calc(100%-19rem))] sm:-translate-x-1/2">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900/94 px-4 py-2 shadow-lg transition focus-within:border-white/25 focus-within:bg-zinc-900">
            <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 160)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-full p-0.5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {focused && query.trim().length > 0 && (
            <div className="custom-scrollbar absolute left-0 right-0 top-full mt-2 max-h-72 overflow-y-auto rounded-2xl border border-white/10 bg-zinc-900/98 p-1.5 shadow-2xl">
              {results.length === 0 ? (
                <p className="px-3 py-3 text-center text-xs text-zinc-400">{t.noResults}</p>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handlePick(item);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-white/8"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${SYSTEM_DOT_COLOR[item.system]}`}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-zinc-100 sm:text-sm">
                          {item.names[language]}
                        </p>
                        <p className="truncate text-[11px] italic text-zinc-500">
                          {item.names.la}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400">
                      {t.systems[item.system]}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Direita: seletor de idioma compacto + botão discreto de informações/créditos */}
        <div className="pointer-events-auto order-2 flex items-center gap-1.5 sm:order-3">
          <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-zinc-900/94 p-1 shadow-lg">
            <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-zinc-400" />
            {['pt', 'en', 'la'].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onChangeLanguage(lang)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase transition ${
                  language === lang
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-100'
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
                className={`hidden rounded-full px-2 py-1 text-[10px] font-medium transition sm:inline-flex ${
                  showLatinSubtitle
                    ? 'bg-white/12 text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                +LA
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenInfo}
            title={t.infoModalTitle}
            aria-label={t.infoModalTitle}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-zinc-900/94 text-zinc-400 shadow-lg transition hover:border-white/20 hover:text-zinc-100"
          >
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Seções e modo quiz */}
      <div className="flex justify-center gap-2">
        <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-zinc-900/94 p-1 shadow-lg">
          {SECTION_ITEMS.map(({ id, dot, requiredGlb }) => {
            const isSelected = activeSection === id;
            const isMissing = anyGlbLoaded && requiredGlb && !availableGlbs[requiredGlb];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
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
        </div>
        <button
          type="button"
          onClick={onToggleQuiz}
          aria-label={t.quizButton}
          className={`pointer-events-auto flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-lg transition ${
            quizActive
              ? 'border-amber-300/60 bg-amber-300 text-zinc-950'
              : 'border-white/10 bg-zinc-900/94 text-zinc-200 hover:border-amber-300/40 hover:text-amber-200'
          }`}
        >
          <Target className="h-3.5 w-3.5" />
          <span>{t.quizButton}</span>
        </button>
        <button
          type="button"
          onClick={onOpenAiTutor}
          aria-label={t.aiTutorButton}
          className={`pointer-events-auto flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-lg transition ${
            aiTutorOpen
              ? 'border-amber-300/60 bg-amber-300 text-zinc-950'
              : 'border-white/10 bg-zinc-900/94 text-zinc-200 hover:border-amber-300/40 hover:text-amber-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t.aiTutorButton}</span>
        </button>
      </div>
    </header>
  );
}
