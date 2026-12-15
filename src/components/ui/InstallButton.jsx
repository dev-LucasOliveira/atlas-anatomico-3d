import { Download } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { translations } from '../../i18n/translations';
import {
  canPromptInstall,
  isIos,
  isStandalone,
  promptInstall,
  subscribeInstall,
} from '../../utils/pwa';

/** Só aparece quando dá para instalar: aviso nativo do navegador ou instrução no iOS. */
export function InstallButton({ language = 'pt' }) {
  const t = translations[language] ?? translations.pt;
  const canPrompt = useSyncExternalStore(subscribeInstall, canPromptInstall);
  const [helpOpen, setHelpOpen] = useState(false);
  const showIosHelp = !canPrompt && isIos() && !isStandalone();

  if (!canPrompt && !showIosHelp) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={canPrompt ? promptInstall : () => setHelpOpen((open) => !open)}
        aria-expanded={showIosHelp ? helpOpen : undefined}
        aria-label={t.installApp}
        title={t.installApp}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-zinc-900/95 text-zinc-300 shadow-lg transition hover:border-white/25 hover:text-white"
      >
        <Download className="h-4 w-4" />
      </button>
      {showIosHelp && helpOpen && (
        <p
          role="status"
          className="fixed inset-x-3 top-28 z-40 mx-auto max-w-xs rounded-2xl border border-white/12 bg-zinc-900/98 p-3 text-xs leading-relaxed text-zinc-200 shadow-2xl"
        >
          {t.installIosHelp}
        </p>
      )}
    </div>
  );
}
