import { ArrowUpRight, LockKeyhole, Sparkles } from 'lucide-react'
import ScrollReveal from './ScrollReveal'

function AssistantShowcase() {
  return (
    <section className="assistant-section landing-section">
      <ScrollReveal className="assistant-copy">
        <span className="section-eyebrow">A HELPFUL SECOND LOOK</span>
        <h2>Good questions<br />make money <span>clearer.</span></h2>
        <p>
          Ask Caiakho about your spending and get a grounded answer from your
          own budget. No judgement, just a useful next step.
        </p>
        <a href="#features" className="text-link">
          Explore Caiakho <ArrowUpRight aria-hidden="true" />
        </a>
      </ScrollReveal>

      <ScrollReveal className="assistant-chat-wrap">
        <div className="assistant-chat">
          <div className="assistant-chat__header">
            <span className="assistant-chat__avatar"><Sparkles aria-hidden="true" /></span>
            <span><strong>Caiakho assistant</strong><small>Here to help you see the picture</small></span>
            <span className="assistant-chat__online" aria-label="Online" />
          </div>
          <div className="assistant-chat__messages">
            <p className="chat-bubble chat-bubble--user">
              Where did I spend more this month?
            </p>
            <p className="chat-bubble chat-bubble--assistant">
              Food is your highest category at <strong>₹4,500.</strong> That’s
              ₹700 more than last month.
            </p>
          </div>
          <div className="assistant-chat__input">
            <span>Ask about your budget...</span>
            <span><ArrowUpRight aria-hidden="true" /></span>
          </div>
        </div>
        <p className="assistant-privacy">
          <LockKeyhole aria-hidden="true" />
          Caiakho only answers about your own budget.
        </p>
      </ScrollReveal>
    </section>
  )
}

export default AssistantShowcase
