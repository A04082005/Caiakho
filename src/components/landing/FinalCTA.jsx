import { ArrowRight } from 'lucide-react'
import ScrollReveal from './ScrollReveal'

function FinalCTA({ onSignup }) {
  return (
    <ScrollReveal>
      <section className="final-cta landing-section">
        <div>
          <span className="section-eyebrow">YOUR NEXT STEP</span>
          <h2>Make room for<br />what matters.</h2>
          <p>Start with a clearer budget. Make the next decision confidently.</p>
        </div>
        <button
          className="landing-button landing-button--black"
          onClick={onSignup}
        >
          Get started for free <ArrowRight aria-hidden="true" />
        </button>
      </section>
    </ScrollReveal>
  )
}

export default FinalCTA
