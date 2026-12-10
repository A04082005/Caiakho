import ScrollReveal from './ScrollReveal'

const stats = [
  { value: '6', label: 'core budget tools' },
  { value: '₹', label: 'built for Indian finances' },
  { value: 'AI', label: 'clear monthly guidance' },
]

function StatsStrip() {
  return (
    <ScrollReveal>
      <section className="stats-strip landing-section" aria-label="Caiakho at a glance">
        {stats.map((stat) => (
          <div className="stats-strip__item" key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </section>
    </ScrollReveal>
  )
}

export default StatsStrip
