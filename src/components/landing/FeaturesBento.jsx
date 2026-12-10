import {
  ArrowUpRight,
  BarChart3,
  HeartPulse,
  MapPinned,
  Sparkles,
  UsersRound,
  WalletCards,
} from 'lucide-react'
import ScrollReveal from './ScrollReveal'

const features = [
  {
    title: 'Smart expense tracking',
    copy: 'Add income and expenses, then see every category clearly.',
    icon: WalletCards,
    variant: 'expense',
    visual: (
      <div className="mini-bars" aria-hidden="true">
        <span /><span /><span /><span /><span /><span /><span />
      </div>
    ),
  },
  {
    title: 'Regional budget templates',
    copy: 'Choose a plan for your profile, location and lifestyle.',
    icon: MapPinned,
    variant: 'regional',
    visual: (
      <div className="city-pills" aria-hidden="true">
        <span>Mumbai</span><span>Bengaluru</span><span>Hyderabad</span>
      </div>
    ),
  },
  {
    title: 'Friends & roommate splits',
    copy: 'Share group costs fairly and keep balances easy to understand.',
    icon: UsersRound,
    variant: 'split',
    visual: (
      <div className="avatar-stack" aria-hidden="true">
        <span>A</span><span>M</span><span>S</span><small>+2</small>
      </div>
    ),
  },
  {
    title: 'AI financial assistant',
    copy: 'Ask focused budget questions and get a clear answer from your data.',
    icon: Sparkles,
    variant: 'safe',
    visual: (
      <div className="mini-safe" aria-hidden="true">
        <span>₹14,200</span><i><b /></i>
      </div>
    ),
  },
  {
    title: 'Financial health score',
    copy: 'Measure savings, budget control and everyday spending habits.',
    icon: HeartPulse,
    variant: 'health',
    visual: (
      <div className="mini-health" aria-hidden="true">
        <span>85</span><small>Good momentum</small>
      </div>
    ),
  },
  {
    title: 'AI monthly report',
    copy: 'Turn monthly charts into a useful plain-language summary.',
    icon: BarChart3,
    variant: 'report',
    visual: (
      <div className="mini-report" aria-hidden="true">
        <span>Month over month</span><strong>+12% saved <ArrowUpRight /></strong>
      </div>
    ),
  },
]

function FeaturesBento() {
  return (
    <section className="features-section landing-section" id="features">
      <ScrollReveal>
        <div className="section-heading">
          <span className="section-eyebrow">A LITTLE MORE CLARITY</span>
          <h2>Everything money needs.<br /><span>Nothing it doesn’t.</span></h2>
        </div>
      </ScrollReveal>

      <div className="features-bento">
        {features.map(({ title, copy, icon: Icon, variant, visual }, index) => (
          <ScrollReveal className={`feature-reveal feature-reveal--${index + 1}`} key={title}>
            <article className={`feature-card feature-card--${variant}`}>
              <div className="feature-card__top">
                <span className="feature-card__icon"><Icon aria-hidden="true" /></span>
                <ArrowUpRight aria-hidden="true" className="feature-card__arrow" />
              </div>
              <h3>{title}</h3>
              <p>{copy}</p>
              <div className="feature-card__visual">{visual}</div>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}

export default FeaturesBento
