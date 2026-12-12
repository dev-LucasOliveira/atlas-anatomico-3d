import { BookOpen, Bot, X } from 'lucide-react';
import { translations } from '../../i18n/translations';

export function StudyDock({
  activeTab,
  onTabChange,
  onClose,
  structureContent,
  tutorContent,
}) {
  const t = translations.pt;

  const tabs = [
    { id: 'structure', label: t.studyStructureTab, icon: BookOpen },
    { id: 'tutor', label: t.studyTutorTab, icon: Bot },
  ];

  return (
    <aside className="pointer-events-none fixed inset-x-3 bottom-3 z-20 sm:inset-x-auto sm:right-4 sm:top-20 sm:w-[360px]">
      <section className="pointer-events-auto flex max-h-[calc(100dvh-9.5rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/96 shadow-2xl shadow-black/55 sm:max-h-[calc(100dvh-6rem)]">
        <div className="flex items-center justify-between gap-2 border-b border-white/8 px-3 py-2">
          <div role="tablist" aria-label={t.studyTabsLabel} className="flex min-w-0 gap-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                tabIndex={activeTab === id ? 0 : -1}
                onClick={() => onTabChange(id)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                  event.preventDefault();
                  const currentIndex = tabs.findIndex((tab) => tab.id === id);
                  const direction = event.key === 'ArrowRight' ? 1 : -1;
                  const nextIndex = (currentIndex + direction + tabs.length) % tabs.length;
                  onTabChange(tabs[nextIndex].id);
                  event.currentTarget.parentElement
                    ?.querySelectorAll('[role="tab"]')
                    [nextIndex]?.focus();
                }}
                className={`flex min-w-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium transition ${
                  activeTab === id
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-400 hover:bg-white/8 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.studyClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/8 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div role="tabpanel" className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
          {activeTab === 'structure' && structureContent}
          {activeTab === 'tutor' && tutorContent}
        </div>
      </section>
    </aside>
  );
}
