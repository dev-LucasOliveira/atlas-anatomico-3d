import { BookOpen, Bot, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useState } from 'react';
import { translations } from '../../i18n/translations';

export function StudyDock({
  open = true,
  activeTab,
  selectedTitle,
  cameraBar,
  onTabChange,
  onClose,
  structureContent,
  tutorContent,
}) {
  const t = translations.pt;
  // Estados de altura no celular e tablet: 'peek' (mínimo), 'half' (padrão), 'full' (expandido)
  const [sheetSize, setSheetSize] = useState('half');

  const tabs = [
    { id: 'structure', label: t.studyStructureTab, icon: BookOpen },
    { id: 'tutor', label: t.studyTutorTab, icon: Bot },
  ];

  const handleTabSelect = (id) => {
    onTabChange(id);
    if (sheetSize === 'peek') {
      setSheetSize(id === 'tutor' ? 'full' : 'half');
    } else if (id === 'tutor' && sheetSize === 'half') {
      setSheetSize('full');
    }
  };

  const cycleSize = () => {
    setSheetSize((prev) => (prev === 'half' ? 'full' : prev === 'full' ? 'peek' : 'half'));
  };

  const toggleExpand = () => {
    setSheetSize((prev) => (prev === 'full' ? 'half' : 'full'));
  };

  const togglePeek = () => {
    setSheetSize((prev) => (prev === 'peek' ? 'half' : 'peek'));
  };

  const heightClass =
    sheetSize === 'peek'
      ? 'max-h-[4.75rem]'
      : sheetSize === 'full'
        ? 'max-h-[78dvh]'
        : 'max-h-[45dvh] md:max-h-[42dvh]';

  return (
    <aside
      aria-hidden={!open}
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col transition-all duration-200 ease-out md:inset-x-auto md:bottom-3 md:left-1/2 md:w-[min(680px,calc(100vw-2rem))] md:-translate-x-1/2 xl:bottom-16 xl:left-auto xl:right-4 xl:top-28 xl:w-[376px] xl:translate-x-0 ${
        open
          ? 'translate-y-0 opacity-100 xl:translate-x-0'
          : 'translate-y-4 opacity-0 xl:translate-y-0 xl:translate-x-4'
      }`}
    >
      {open && sheetSize !== 'full' && cameraBar}
      <section
        className={`flex flex-col overflow-hidden rounded-t-3xl border border-b-0 border-white/12 bg-zinc-900/98 pb-[env(safe-area-inset-bottom)] shadow-2xl shadow-black/70 transition-[max-height] duration-200 ease-out md:rounded-2xl md:border-b md:pb-0 xl:h-full xl:max-h-none ${
          open ? 'pointer-events-auto' : 'pointer-events-none'
        } ${heightClass}`}
      >
        {/* Alça superior tocável (apenas celular e tablet) */}
        <button
          type="button"
          onClick={cycleSize}
          aria-label="Ajustar altura do painel"
          className="flex w-full items-center justify-center pt-2.5 pb-1 xl:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-white/25" />
        </button>

        {/* Barra de abas e controles do sheet */}
        <div className="flex items-center justify-between gap-2 border-b border-white/8 px-3 py-2">
          <div role="tablist" aria-label={t.studyTabsLabel} className="flex min-w-0 items-center gap-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                tabIndex={activeTab === id ? 0 : -1}
                onClick={() => handleTabSelect(id)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                  event.preventDefault();
                  const currentIndex = tabs.findIndex((tab) => tab.id === id);
                  const direction = event.key === 'ArrowRight' ? 1 : -1;
                  const nextIndex = (currentIndex + direction + tabs.length) % tabs.length;
                  handleTabSelect(tabs[nextIndex].id);
                  event.currentTarget.parentElement
                    ?.querySelectorAll('[role="tab"]')
                    [nextIndex]?.focus();
                }}
                className={`flex min-h-[36px] min-w-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === id
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-400 hover:bg-white/8 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}

            {sheetSize === 'peek' && selectedTitle && (
              <span className="ml-1 truncate text-xs font-medium text-zinc-300 xl:hidden">
                · {selectedTitle}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {/* Recolher para barra mínima / restaurar (celular e tablet) */}
            <button
              type="button"
              onClick={sheetSize === 'peek' ? togglePeek : toggleExpand}
              aria-label={sheetSize === 'full' ? 'Reduzir painel' : 'Expandir painel'}
              title={sheetSize === 'full' ? 'Reduzir painel' : 'Expandir painel'}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-white/10 hover:text-white xl:hidden"
            >
              {sheetSize === 'full' ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>

            {sheetSize !== 'peek' && (
              <button
                type="button"
                onClick={togglePeek}
                aria-label="Minimizar painel"
                title="Minimizar para ver o modelo 3D"
                className="flex h-9 items-center justify-center rounded-xl px-2 text-[11px] font-medium text-zinc-400 transition hover:bg-white/10 hover:text-white xl:hidden"
              >
                Ver 3D
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={t.studyClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Conteúdo rolável (oculto no estado 'peek' no celular/tablet) */}
        <div
          role="tabpanel"
          className={`custom-scrollbar min-h-0 flex-1 overflow-y-auto ${
            sheetSize === 'peek' ? 'hidden xl:block' : 'block'
          }`}
        >
          {activeTab === 'structure' && structureContent}
          {activeTab === 'tutor' && tutorContent}
        </div>
      </section>
    </aside>
  );
}
