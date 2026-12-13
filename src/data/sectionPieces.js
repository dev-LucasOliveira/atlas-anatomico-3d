import {
  getLabSpecimenById,
  LAB_SPECIMENS,
  labPinToCatalogEntry,
} from './labSpecimens.js';

export const SECTION_PIECES = LAB_SPECIMENS.map((specimen) => ({
  ...specimen,
  url: specimen.modelPath,
  camera: specimen.defaultCamera,
  credit: specimen.credits,
  structures: specimen.pins,
}));

export function getSectionPieceById(id) {
  const specimen = getLabSpecimenById(id);
  if (!specimen) return null;
  return {
    ...specimen,
    url: specimen.modelPath,
    camera: specimen.defaultCamera,
    credit: specimen.credits,
    structures: specimen.pins,
  };
}

export function sectionStructureToCatalogEntry(piece, item) {
  return labPinToCatalogEntry(piece, item);
}
