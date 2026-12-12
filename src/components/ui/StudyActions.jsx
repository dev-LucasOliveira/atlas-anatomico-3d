import { BookOpen, Target } from 'lucide-react';
import { translations } from '../../i18n/translations';

export function StudyActions({ studyDockOpen, quizActive, onOpenStudyDock, onToggleQuiz }) {
  const t = translations.pt;

  return (
    <div className="pointer-events-none fixed bottom-20 left-3 z-20 flex gap-2 sm:bottom-4 sm:left-4">
      <button
        type="button"
        onClick={() => onOpenStudyDock('structure')}
        className={`pointer-events-auto flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-xl transition ${
          studyDockOpen
            ? 'border-amber-300/60 bg-amber-300 text-zinc-950'
            : 'border-white/10 bg-zinc-900/94 text-zinc-200 hover:border-amber-300/40 hover:text-amber-200'
        }`}
      >
        <BookOpen className="h-3.5 w-3.5" />
        {t.studyButton}
      </button>
      <button
        type="button"
        onClick={onToggleQuiz}
        className={`pointer-events-auto flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-xl transition ${
          quizActive
            ? 'border-amber-300/60 bg-amber-300 text-zinc-950'
            : 'border-white/10 bg-zinc-900/94 text-zinc-200 hover:border-amber-300/40 hover:text-amber-200'
        }`}
      >
        <Target className="h-3.5 w-3.5" />
        {t.quizButton}
      </button>
    </div>
  );
}
