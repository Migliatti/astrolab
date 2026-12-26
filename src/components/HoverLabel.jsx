export function HoverLabel({ destination, isSelected }) {
  if (!destination) return null

  return (
    <p className="hover-label hud-surface" role="status" aria-live="polite">
      <strong>{destination.name}</strong>
      <span className="hud-label">{isSelected ? 'Toque de novo para viajar' : destination.type}</span>
    </p>
  )
}
