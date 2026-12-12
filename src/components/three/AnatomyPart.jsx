export function AnatomyPart({
  id,
  visible,
  isolatedId,
  onSelect,
  onHover,
  children,
}) {
  if (!visible) return null;

  const isDimmed = isolatedId !== null && isolatedId !== id;

  const handleClick = (e) => {
    // Ignora cliques gerados ao final de um arraste de câmera (> 6px)
    if (e.delta > 6) return;
    e.stopPropagation();
    onSelect(id);
  };

  const handlePointerOver = (e) => {
    if (isDimmed) return;
    e.stopPropagation();
    onHover(id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e) => {
    e.stopPropagation();
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group
      name={id}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {children}
    </group>
  );
}
