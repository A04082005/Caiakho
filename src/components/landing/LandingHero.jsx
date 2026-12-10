import {
  ArrowRight,
  Check,
  CircleHelp,
  Sparkles,
} from 'lucide-react'
import ScrollReveal from './ScrollReveal'

function LandingHero({ onSignup }) {
  return (
    <section className="hero landing-section">
      <ScrollReveal className="hero-copy">
        <div className="hero-eyebrow">
          <Sparkles aria-hidden="true" />
          SMART BUDGETING, MADE SIMPLE
        </div>

        <h1>
          Make your money
          <br />
          <span>work with purpose.</span>
        </h1>

        <p className="hero-description">
          Track expenses, plan smarter budgets and see exactly
          <br className="desktop-break" /> what is safe to spend.
        </p>

        <div className="hero-actions">
          <button
            className="landing-button landing-button--black"
            onClick={onSignup}
          >
            Get started <ArrowRight aria-hidden="true" />
          </button>
          <a className="landing-button landing-button--outline" href="#how-it-works">
            See how it works
          </a>
        </div>

        <ul className="hero-trust" aria-label="Caiakho benefits">
          <li><Check aria-hidden="true" /> Free to start</li>
          <li><Check aria-hidden="true" /> No bank login needed</li>
          <li><Check aria-hidden="true" /> Made for India</li>
        </ul>
      </ScrollReveal>

      <ScrollReveal className="hero-visual">
        <div className="preview-blob" aria-hidden="true" />

        <article className="preview-safe-card">
          <div className="preview-safe-card__top">
            <span className="preview-kicker">SAFE TO SPEND</span>
            <span className="preview-status"><span /> On track</span>
          </div>
          <strong className="preview-balance">₹14,200</strong>
          <span className="preview-caption">You can spend this with confidence</span>
          <svg
            className="preview-sparkline"
            viewBox="0 0 300 58"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M2 42 C28 38 32 19 58 26 S91 47 116 31 S148 9 170 23 S204 42 226 27 S264 11 298 17" />
            <path className="preview-sparkline__fill" d="M2 42 C28 38 32 19 58 26 S91 47 116 31 S148 9 170 23 S204 42 226 27 S264 11 298 17 V58 H2 Z" />
          </svg>
          <div className="preview-safe-card__bottom">
            <span><CircleHelp aria-hidden="true" /> Your monthly plan</span>
            <strong>12 days left</strong>
          </div>
        </article>

        <article className="preview-health-card">
          <div className="preview-health-card__ring">
            <svg viewBox="0 0 72 72" aria-hidden="true">
              <circle className="health-ring__track" cx="36" cy="36" r="29" />
              <circle className="health-ring__value" cx="36" cy="36" r="29" />
            </svg>
            <span>85<small>/100</small></span>
          </div>
          <div>
            <span className="preview-card-label">Financial health</span>
            <strong>Looking good</strong>
          </div>
        </article>

        <article className="preview-food-card">
          <div className="preview-food-card__heading">
            <span className="preview-card-label">Food budget</span>
            <strong>90%</strong>
          </div>
          <div className="food-progress"><span /></div>
          <span className="preview-food-card__remaining">₹500 left</span>
        </article>

        <div className="preview-ai-chip">
          <Sparkles aria-hidden="true" />
          <span><strong>AI insight</strong> Shopping is up 25% this month</span>
        </div>
      </ScrollReveal>
    </section>
  )
}

export default LandingHero
