function cleanText(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

function getLocalizedName(names, language) {
  if (!names) return '';
  return cleanText(names[language] ?? names.pt ?? names.en ?? names.la);
}

export function buildAiTutorContext(structure, language, extras = {}) {
  const proseLang = language === 'en' ? 'en' : 'pt';
  const {
    catalogById = null,
    landmarks = [],
    activeLandmarkId = null,
    activeSystems = [],
    selectedStructures = [],
    cutState = null,
    mode = 'atlas',
  } = extras;

  const selectedStructureNames = Array.isArray(selectedStructures)
    ? selectedStructures
        .map((item) =>
          typeof item === 'string' ? cleanText(item) : getLocalizedName(item?.names, language),
        )
        .filter(Boolean)
        .slice(0, 16)
    : [];

  const cutMode = cutState?.enabled
    ? {
        axis: cleanText(cutState.axis),
        inverted: Boolean(cutState.inverted),
        presetId: cleanText(cutState.presetId),
      }
    : null;

  const normalizedSystems = Array.isArray(activeSystems)
    ? activeSystems.map((s) => cleanText(s)).filter(Boolean).slice(0, 8)
    : [];

  if (!structure) {
    return {
      language: proseLang,
      mode: mode === 'lab' ? 'lab' : 'atlas',
      name: '',
      latinName: '',
      system: '',
      region: '',
      summary: '',
      functionText: '',
      connections: [],
      landmarks: [],
      activeLandmark: null,
      activeSystems: normalizedSystems,
      selectedStructures: selectedStructureNames,
      cutMode,
    };
  }

  const connections = Array.isArray(structure.connections)
    ? structure.connections
        .map((id) => {
          const item = catalogById?.[id];
          return item ? getLocalizedName(item.names, language) : '';
        })
        .filter(Boolean)
        .slice(0, 12)
    : [];

  const safeLandmarks = Array.isArray(landmarks) ? landmarks : [];
  const landmarkNames = safeLandmarks
    .map((lm) => getLocalizedName(lm.names, language))
    .filter(Boolean)
    .slice(0, 16);

  const focusedLandmarkObj = activeLandmarkId
    ? safeLandmarks.find((lm) => lm.id === activeLandmarkId) ?? null
    : null;
  const activeLandmark = focusedLandmarkObj
    ? {
        name: getLocalizedName(focusedLandmarkObj.names, language),
        latinName: cleanText(focusedLandmarkObj.names?.la),
        description: cleanText(
          focusedLandmarkObj.description?.[proseLang] ?? focusedLandmarkObj.description?.pt,
        ),
      }
    : null;

  return {
    language: proseLang,
    mode: mode === 'lab' ? 'lab' : 'atlas',
    name: getLocalizedName(structure.names, language),
    latinName: cleanText(structure.names?.la),
    system: cleanText(structure.system),
    region: cleanText(structure.region),
    summary: cleanText(structure.summary?.[proseLang] ?? structure.summary?.pt),
    functionText: cleanText(structure.functionText?.[proseLang] ?? structure.functionText?.pt),
    connections,
    landmarks: landmarkNames,
    activeLandmark,
    activeSystems: normalizedSystems,
    selectedStructures: selectedStructureNames,
    cutMode,
  };
}
