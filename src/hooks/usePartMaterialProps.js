import { useMemo } from 'react';

export function usePartMaterialProps({
  id,
  baseColor,
  opacity,
  selectedId,
  hoveredId,
  isolatedId,
}) {
  const isSelected = selectedId === id;
  const isHovered = hoveredId === id;
  const isDimmedByIsolation = isolatedId !== null && isolatedId !== id;

  return useMemo(() => {
    const effectiveOpacity = isDimmedByIsolation ? Math.min(opacity, 0.12) : opacity;
    const isTransparent = effectiveOpacity < 0.99;

    let emissive = '#000000';
    let emissiveIntensity = 0;

    if (isSelected) {
      emissive = '#06b6d4';
      emissiveIntensity = 0.55;
    } else if (isHovered && !isDimmedByIsolation) {
      emissive = '#38bdf8';
      emissiveIntensity = 0.3;
    }

    return {
      color: isSelected ? '#67e8f9' : baseColor,
      emissive,
      emissiveIntensity,
      transparent: isTransparent,
      opacity: effectiveOpacity,
      roughness: 0.45,
      metalness: 0.06,
      depthWrite: !isTransparent,
    };
  }, [baseColor, isDimmedByIsolation, isHovered, isSelected, opacity]);
}
