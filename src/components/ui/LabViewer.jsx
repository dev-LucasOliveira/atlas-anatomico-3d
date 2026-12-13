import {
  ArrowLeft,
  Bot,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Microscope,
  RotateCcw,
} from 'lucide-react';
import { getLabRegionLabel, getSpecimenTitle } from '../../data/labSpecimens';

export function LabViewer({
  specimen,
  language,
  selectedId,
  examMode,
  revealedPinIds,
  studyDockOpen,
  onBackToCatalog,
  onSelectPin,
  onToggleExamMode,
  onRevealPin,
  onRevealAllPins,
  onHideAllPins,
  onOpenTutor,
  onResetCamera,
}) {
  const pins = specimen.pins ?? [];
  const title = getSpecimenTitle(specimen, language);
  const selectedPin = pins.find((p) => p.id === selectedId) ?? null;
  const isSelectedUnrevealed = Boolean(
    examMode && selectedPin && !revealedPinIds.has(selectedPin.id),
  );
  const revealedCount = pins.filter((p) => revealedPinIds.has(p.id)).length;
  const allRevealed = pins.length > 0 && revealedCount === pins.length;

  return (
    <section
      aria-label={title}
      className={`pointer-events-auto fixed z-20 flex max-h-[calc(100dvh-7.5rem)] w-[calc(100vw-1.5rem)] max-w-xs flex-col rounded-2xl border border-white/12 bg-zinc-900/95 p-3.5 text-zinc-100 shadow-2xl sm:w-80 ${
        studyDockOpen
          ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 hidden xl:flex'
          : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 lg:bottom-4 lg:left-4'
      }`}
    >
      {/* Topo: Voltar ao Laboratório + Resetar câmera */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/12 bg-zinc-950/80 px-3 py-1 text-xs font-medium text-zinc-100 transition hover:border-amber-300/50 hover:text-amber-200"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          <span>Voltar ao Laboratório</span>
        </button>

        {onResetCamera && (
          <button
            type="button"
            onClick={onResetCamera}
            title="Centralizar peça"
            aria-label="Centralizar peça"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/12 bg-zinc-950/70 text-zinc-300 transition hover:border-white/25 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Identificação da peça */}
      <div className="mb-2.5 border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
          <Microscope className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {getLabRegionLabel(specimen.region)}
            {specimen.type ? ` · ${specimen.type}` : ''}
          </span>
        </div>
        <h2 className="mt-0.5 text-sm font-semibold leading-snug text-zinc-50">{title}</h2>
      </div>

      {/* Controles: Modo Prova + Tutor IA */}
      <div className="mb-2.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleExamMode}
          aria-pressed={examMode}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
            examMode
              ? 'border-amber-300/60 bg-amber-300 text-zinc-950'
              : 'border-white/10 bg-zinc-950/60 text-zinc-200 hover:border-white/25 hover:bg-white/10'
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5 shrink-0" />
          <span>Modo Prova</span>
        </button>

        <button
          type="button"
          onClick={onOpenTutor}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950/60 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-300/45 hover:text-amber-200"
        >
          <Bot className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span>Tutor IA</span>
        </button>
      </div>

      {/* Barra auxiliar do Modo Prova */}
      {examMode && (
        <div className="mb-2.5 rounded-xl border border-amber-300/25 bg-amber-300/8 p-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-medium text-amber-200">
              Reveladas: {revealedCount}/{pins.length}
            </span>
            <button
              type="button"
              onClick={allRevealed ? onHideAllPins : onRevealAllPins}
              className="text-[11px] font-semibold text-amber-300 underline decoration-amber-300/40 transition hover:text-amber-100"
            >
              {allRevealed ? 'Ocultar todas' : 'Revelar todas'}
            </button>
          </div>

          {isSelectedUnrevealed && selectedPin ? (
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-amber-300/20 pt-2">
              <span className="text-[11px] text-zinc-200">
                Pin <strong className="text-amber-300">#{selectedPin.number}</strong> em foco
              </span>
              <button
                type="button"
                onClick={() => onRevealPin(selectedPin.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-300 px-2.5 py-1 text-[11px] font-semibold text-zinc-950 transition hover:bg-amber-200"
              >
                <Eye className="h-3 w-3" />
                <span>Revelar</span>
              </button>
            </div>
          ) : (
            <p className="mt-1 text-[10px] leading-relaxed text-zinc-300">
              Clique em um pin numerado para inspecionar e tente lembrar o nome antes de revelar.
            </p>
          )}
        </div>
      )}

      {/* Lista de pins numerados clicáveis */}
      <div className="flex min-h-0 flex-1 flex-col">
        <p className="mb-1.5 text-[11px] font-medium text-zinc-400">
          Estruturas mapeadas ({pins.length})
        </p>
        <div className="custom-scrollbar max-h-52 space-y-1 overflow-y-auto pr-0.5">
          {pins.map((pin) => {
            const isSelected = selectedId === pin.id;
            const isHidden = examMode && !revealedPinIds.has(pin.id);
            const label = pin.names[language] ?? pin.names.pt;

            return (
              <div
                key={pin.id}
                className={`flex items-center gap-1 rounded-xl border transition ${
                  isSelected
                    ? 'border-amber-300/70 bg-amber-300 text-zinc-950'
                    : 'border-white/8 bg-zinc-950/60 text-zinc-200 hover:border-amber-300/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectPin(pin)}
                  className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-1.5 text-left text-xs"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      isSelected ? 'bg-zinc-950/20 text-zinc-950' : 'bg-white/10 text-amber-300'
                    }`}
                  >
                    {pin.number}
                  </span>
                  {isHidden ? (
                    <span
                      className={`truncate italic ${
                        isSelected ? 'font-medium text-zinc-900' : 'text-zinc-500'
                      }`}
                    >
                      Estrutura oculta · #{pin.number}
                    </span>
                  ) : (
                    <span className={`truncate ${isSelected ? 'font-semibold' : ''}`}>{label}</span>
                  )}
                </button>

                {isHidden && (
                  <button
                    type="button"
                    onClick={() => onRevealPin(pin.id)}
                    title={`Revelar pin #${pin.number}`}
                    aria-label={`Revelar pin #${pin.number}`}
                    className={`mr-1 flex h-6 shrink-0 items-center gap-1 rounded-lg px-2 text-[10px] font-semibold transition ${
                      isSelected
                        ? 'bg-zinc-950/15 text-zinc-950 hover:bg-zinc-950/25'
                        : 'bg-white/8 text-amber-300 hover:bg-amber-300/20'
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    <span className="hidden sm:inline">Revelar</span>
                  </button>
                )}

                {!isHidden && examMode && (
                  <span
                    aria-hidden="true"
                    className={`mr-2 shrink-0 ${isSelected ? 'text-zinc-900/70' : 'text-zinc-500'}`}
                  >
                    <EyeOff className="h-3 w-3 opacity-0" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Créditos discretos da licença no rodapé */}
      {specimen.credits && (
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2 text-[10px] text-zinc-400">
          <span className="truncate">
            {specimen.credits.author}
            {specimen.credits.source ? ` · ${specimen.credits.source}` : ''} ·{' '}
            {specimen.credits.license}
          </span>
          {specimen.credits.url && (
            <a
              href={specimen.credits.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-zinc-300 underline decoration-white/25 transition hover:text-white"
            >
              <span>Fonte</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </div>
      )}
    </section>
  );
}
