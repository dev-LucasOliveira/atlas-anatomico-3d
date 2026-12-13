import { BookOpen, Target } from 'lucide-react';
import { translations } from '../../i18n/translations';

export function StudyActions({
  studyDockOpen,
  quizActive,
  showQuiz = true,
  onOpenStudyDock,
  onToggleQuiz,
}) {
  const t = translations.pt;

  return (
    <div
      className={`pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 items-center gap-2 sm:inset-x-4 lg:bottom-4 ${
        showQuiz ? 'justify-between' : 'justify-end'
      } ${studyDockOpen ? 'hidden xl:flex' : 'flex'}`}
    >
      {showQuiz && (
        <button
          type="button"
          onClick={onToggleQuiz}
          className={`pointer-events-auto flex min-h-[42px] items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-xl transition ${
            quizActive
              ? 'border-white/25 bg-white/12 text-white'
              : 'border-white/12 bg-zinc-900/95 text-zinc-100 hover:border-white/25 hover:text-white'
          }`}
        >
          <Target className="h-4 w-4 shrink-0" />
          <span>{t.quizButton}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => onOpenStudyDock('structure')}
        className={`pointer-events-auto flex min-h-[42px] items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-xl transition ${
          studyDockOpen
            ? 'border-white/25 bg-white/12 text-white'
            : 'border-white/12 bg-zinc-900/95 text-zinc-100 hover:border-white/25 hover:text-white'
        }`}
      >
        <BookOpen className="h-4 w-4 shrink-0" />
        <span>{t.studyStructureAiButton}</span>
      </button>
    </div>
  );
}
