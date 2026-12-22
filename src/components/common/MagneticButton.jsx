export default function MagneticButton({
  children,
  className = '',
  appearance = 'primary',
  motion = true,
  ...props
}) {
  function handleMouseMove(event) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const button = event.currentTarget
    const rect = button.getBoundingClientRect()
    const x = (event.clientX - rect.left - rect.width / 2) * 0.18
    const y = (event.clientY - rect.top - rect.height / 2) * 0.22

    button.style.transform = `translate(${x}px, ${y}px)`
  }

  function resetMagnetic(event) {
    event.currentTarget.style.transform = 'translate(0px, 0px)'
  }

  return (
    <button
      {...props}
      className={`${appearance === 'custom' ? 'ref-magnetic' : 'ref-primary-cta ref-magnetic'} ${className}`.trim()}
      onMouseMove={motion ? handleMouseMove : undefined}
      onMouseLeave={motion ? resetMagnetic : undefined}
    >
      {children}
    </button>
  )
}
