import { SYSTEM_GLB_PATHS } from '../hooks/useAvailableGlbSystems';
import { LAB_SPECIMENS } from '../data/labSpecimens';

// Mesmo nome usado no runtimeCaching do vite.config.js
const MODEL_CACHE = 'morfos-models';

let installEvent = null;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

export function isIos() {
  // iPadOS se apresenta como Mac, mas tem tela de toque
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
  );
}

/** Baixa os modelos que faltam para o app instalado funcionar sem internet. */
async function downloadModels() {
  if (!window.caches) return;
  const cache = await caches.open(MODEL_CACHE);
  const urls = [
    ...Object.values(SYSTEM_GLB_PATHS),
    ...LAB_SPECIMENS.map((specimen) => specimen.modelPath).filter(Boolean),
  ];
  for (const url of urls) {
    try {
      if (!(await cache.match(url))) await cache.add(url);
    } catch {
      // Sem rede ou sem espaço: tenta de novo na próxima abertura
    }
  }
}

/** Chamado uma vez, antes do React: o navegador pode disparar o evento muito cedo. */
export function initPwa() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installEvent = event;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    installEvent = null;
    notify();
    downloadModels();
  });
  if (isStandalone()) downloadModels();
}

export function subscribeInstall(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const canPromptInstall = () => installEvent !== null;

export async function promptInstall() {
  const event = installEvent;
  if (!event) return;
  installEvent = null;
  notify();
  await event.prompt();
}
