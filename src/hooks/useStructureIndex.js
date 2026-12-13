import { useEffect, useState } from 'react';
import { buildStructureIndex, fetchGlbJson } from '../utils/structureIndex';
import { SYSTEM_GLB_PATHS } from './useAvailableGlbSystems';

/** Catálogo leve de todos os sistemas disponíveis, para busca e quiz. */
export function useStructureIndex(availableGlbs) {
  const [index, setIndex] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    for (const [system, url] of Object.entries(SYSTEM_GLB_PATHS)) {
      if (!availableGlbs[system]) continue;
      fetchGlbJson(url, controller.signal)
        .then((gltf) => {
          const structures = buildStructureIndex(gltf, system);
          setIndex((prev) => ({ ...prev, [system]: structures }));
        })
        .catch((error) => {
          if (error.name !== 'AbortError') console.warn(error);
        });
    }
    return () => controller.abort();
  }, [availableGlbs]);

  return index;
}
