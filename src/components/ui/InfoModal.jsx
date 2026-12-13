import { Monitor, Smartphone, X } from 'lucide-react';
import { translations } from '../../i18n/translations';

export function InfoModal({ open, onClose }) {
  const t = translations.pt;

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 transition-opacity duration-200 ease-out ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      onClick={open ? onClose : undefined}
    >
      <div
        className={`w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/95 p-5 shadow-2xl transition-all duration-200 ease-out ${
          open ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-[0.97] opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-sm font-semibold text-zinc-100">{t.infoModalTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.clearSelection}
            className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs text-zinc-300">
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {t.controlsSectionTitle}
            </h3>
            <div className="mt-2 space-y-2 rounded-xl border border-white/5 bg-zinc-950/60 p-3">
              <div className="flex items-start gap-2.5">
                <Monitor className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <p className="leading-relaxed">{t.controlsHintDesktop}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <Smartphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <p className="leading-relaxed">{t.controlsHintMobile}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {t.creditsSectionTitle}
            </h3>
            <div className="mt-2 space-y-2 rounded-xl border border-white/5 bg-zinc-950/60 p-3 leading-relaxed text-zinc-400">
              <p>
                <strong className="text-zinc-200">Z-Anatomy</strong> — Open-source 3D human anatomy
                atlas, licenciado sob{' '}
                <a
                  href="https://creativecommons.org/licenses/by-sa/4.0/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-200 underline decoration-white/30 hover:text-white"
                >
                  CC BY-SA 4.0
                </a>
                .
              </p>
              <p>
                <strong className="text-zinc-200">BodyParts3D</strong>, © The Database Center for
                Life Science (DBCLS), licenciado sob{' '}
                <a
                  href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-200 underline decoration-white/30 hover:text-white"
                >
                  CC BY-SA 2.1 JP
                </a>
                .
              </p>
              <p>
                <strong className="text-zinc-200">Man Hummus</strong> (AnatomyNUIG) e{' '}
                <strong className="text-zinc-200">Vascular Brain Model</strong> (larevalo) — peças
                em corte sagital licenciadas sob{' '}
                <a
                  href="https://creativecommons.org/licenses/by/4.0/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-200 underline decoration-white/30 hover:text-white"
                >
                  CC BY 4.0
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
