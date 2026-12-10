import { ArrowRight } from 'lucide-react'
import ScrollReveal from './ScrollReveal'

const steps = [
  {
    number: '01',
    title: 'Choose your budget',
    copy: 'Start with a student, hostel, family or professional template.',
  },
  {
    number: '02',
    title: 'Track in seconds',
    copy: 'Add spending as it happens. No bank login required.',
  },
  {
    number: '03',
    title: 'Get clear advice',
    copy: 'See useful patterns and next steps, all in plain language.',
  },
]

function HowItWorks() {
  return (
    <section className="how-section landing-section" id="how-it-works">
      <ScrollReveal>
        <div className="section-heading">
          <span className="section-eyebrow">SIMPLE BY DESIGN</span>
          <h2>Three small steps.<br /><span>A clearer money picture.</span></h2>
        </div>
      </ScrollReveal>
      <div className="steps-grid">
        {steps.map((step, index) => (
          <ScrollReveal className="step-reveal" key={step.number}>
            <article className="step-card">
              <span className="step-card__number">{step.number}</span>
              {index < steps.length - 1 && <ArrowRight className="step-card__arrow" aria-hidden="true" />}
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}

export default HowItWorks
