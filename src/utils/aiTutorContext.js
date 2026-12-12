function cleanText(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

export function buildAiTutorContext(structure, language) {
  if (!structure) return null;

  const proseLang = language === 'en' ? 'en' : 'pt';
  return {
    name: cleanText(structure.names?.[language] ?? structure.names?.pt),
    latinName: cleanText(structure.names?.la),
    system: cleanText(structure.system),
    region: cleanText(structure.region),
    summary: cleanText(structure.summary?.[proseLang]),
    functionText: cleanText(structure.functionText?.[proseLang]),
  };
}
