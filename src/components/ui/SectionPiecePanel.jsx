import { ArrowLeft, ExternalLink, Eye, EyeOff, Microscope } from 'lucide-react';
import { SECTION_PIECES } from '../../data/sectionPieces';

export function SectionPiecePanel({
  piece,
  language,
  selectedId,
  hidePinNames,
  studyDockOpen,
  onSelectPiece,
  onSelectStructure,
  onToggleHidePinNames,
  onExitPiece,
}) {
  return (
    <section
      aria-label={piece.title[language] ?? piece.title.pt}
      className={`pointer-events-auto fixed z-20 w-[calc(100vw-1.5rem)] max-w-xs rounded-2xl border border-white/12 bg-zinc-900/95 p-3.5 text-zinc-100 shadow-2xl sm:w-80 ${
        studyDockOpen
          ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 hidden xl:block'
          : 'bottom-[calc(8rem+env(safe-area-inset-bottom))] left-3 lg:bottom-16 lg:left-4'
      }`}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Microscope className="h-4 w-4 shrink-0 text-amber-300" />
          <h2 className="truncate text-xs font-semibold uppercase tracking-wider text-zinc-100">
            Peça de Laboratório 3D
          </h2>
        </div>
        <button
          type="button"
          onClick={onExitPiece}
          className="flex shrink-0 items-center gap-1 rounded-full border border-white/12 bg-zinc-950/70 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-amber-300/40 hover:text-amber-200"
        >
          <ArrowLeft className="h-3 w-3" />
          <span>Corpo 3D</span>
        </button>
      </div>

      {/* Troca rápida entre as peças piloto */}
      <div className="mb-2.5 grid grid-cols-2 gap-1.5">
        {SECTION_PIECES.map((candidate) => {
          const active = candidate.id === piece.id;
          return (
            <button
              key={candidate.id}
              type="button"
              onClick={() => onSelectPiece(candidate.id)}
              className={`rounded-xl border px-2.5 py-2 text-left transition ${
                active
                  ? 'border-amber-300/60 bg-amber-300/15 text-amber-100'
                  : 'border-white/10 bg-zinc-950/60 text-zinc-300 hover:border-white/25 hover:bg-white/5'
              }`}
            >
              <p className="truncate text-xs font-semibold">
                {candidate.id === 'head_sagittal' ? 'Cabeça & Nariz' : 'Encéfalo Vascular'}
              </p>
              <p className="truncate text-[10px] text-zinc-400">
                {candidate.id === 'head_sagittal' ? 'Corte sagital HD' : 'Corte mediano HD'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Modo Prova */}
      <div className="mb-2.5">
        <button
          type="button"
          onClick={onToggleHidePinNames}
          className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition ${
            hidePinNames
              ? 'border-amber-300/50 bg-amber-300/15 text-amber-200'
              : 'border-white/10 bg-zinc-950/60 text-zinc-200 hover:bg-white/10'
          }`}
        >
          {hidePinNames ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>{hidePinNames ? 'Modo prova (só números)' : 'Mostrar nomes ao passar o mouse'}</span>
        </button>
      </div>

      {/* Roteiro clicável de estruturas internas da peça */}
      <div className="border-t border-white/10 pt-2.5">
        <p className="mb-1.5 text-[11px] font-medium text-zinc-400">
          Pins da peça ({piece.structures.length} estruturas)
        </p>
        <div className="no-scrollbar max-h-44 space-y-1 overflow-y-auto pr-0.5">
          {piece.structures.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectStructure(item)}
                className={`flex w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs transition ${
                  isSelected
                    ? 'border-amber-300/70 bg-amber-300 text-zinc-950 font-semibold'
                    : 'border-white/8 bg-zinc-950/60 text-zinc-200 hover:border-amber-300/40 hover:text-amber-100'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                    isSelected ? 'bg-zinc-950/20 text-zinc-950' : 'bg-white/10 text-amber-300'
                  }`}
                >
                  {item.number}
                </span>
                <span className="truncate">{item.names[language] ?? item.names.pt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Crédito CC BY */}
      <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-zinc-400">
        <span className="truncate">
          {piece.credit.author} · {piece.credit.license}
        </span>
        <a
          href={piece.credit.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-zinc-300 underline decoration-white/25 hover:text-white"
        >
          <span>Fonte</span>
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </div>
    </section>
  );
}
