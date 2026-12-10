import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleCheck,
  CreditCard,
  Menu,
  Play,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Target,
  UsersRound,
  X,
  Zap,
} from 'lucide-react'

const features = [
  {
    icon: ReceiptText,
    label: 'Expense tracking',
    title: 'Every expense, organised instantly',
    copy: 'Add income and expenses in seconds, then see the category, amount and date clearly.',
  },
  {
    icon: Target,
    label: 'Budget templates',
    title: 'A plan built around your life',
    copy: 'Start with student, hostel, family or professional budgets tailored to your routine.',
  },
  {
    icon: UsersRound,
    label: 'Expense split',
    title: 'Shared costs stay fair',
    copy: 'Split friends, roommate or family expenses with clear balances and simple settlements.',
  },
  {
    icon: Sparkles,
    label: 'AI financial assistant',
    title: 'Answers grounded in your budget',
    copy: 'Ask where you spent more and receive practical guidance based on your own data.',
  },
]

function ReferenceLanding({ onLogin, onSignup }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [annual, setAnnual] = useState(true)
  const [monthlySpend, setMonthlySpend] = useState(120000)
  const [employees, setEmployees] = useState(85)
  const annualSpend = monthlySpend * 12
  const cashback = Math.round(annualSpend * 0.015)
  const savings = Math.round(annualSpend * 0.03)
  const hours = Math.round(employees * 0.8)

  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px' }
    )

    document.querySelectorAll('.ref-reveal').forEach((element) => {
      revealObserver.observe(element)
    })

    const handleScroll = () => {
      document.querySelector('.ref-nav')?.classList.toggle(
        'ref-nav--scrolled',
        window.scrollY > 12
      )
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      revealObserver.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleCardMove = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -9
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 11
    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`
    card.style.setProperty('--card-glare-x', `${(x / rect.width) * 100}%`)
    card.style.setProperty('--card-glare-y', `${(y / rect.height) * 100}%`)
  }

  const handleCardLeave = (event) => {
    event.currentTarget.style.transform =
      'perspective(800px) rotateX(0deg) rotateY(-4deg) scale3d(1, 1, 1)'
  }

  const handleMagneticMove = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const button = event.currentTarget
    const rect = button.getBoundingClientRect()
    const x = (event.clientX - rect.left - rect.width / 2) * 0.18
    const y = (event.clientY - rect.top - rect.height / 2) * 0.22
    button.style.transform = `translate(${x}px, ${y}px)`
  }

  const resetMagnetic = (event) => {
    event.currentTarget.style.transform = 'translate(0px, 0px)'
  }

  return (
    <div className="ref-site">
      <header className="ref-nav">
        <div className="ref-nav__inner">
          <a className="ref-brand" href="#" aria-label="Caiakho home">
            <img src="/logo.jpeg" alt="" />
            <span>Caiakho</span>
          </a>

          <nav className="ref-nav__pill" aria-label="Main navigation">
            <a href="#platform">Live platform</a>
            <a href="#features">Capabilities</a>
            <a href="#assistant">AI assistant</a>
            <a href="#calculator">Calculator</a>
            <a href="#pricing">Pricing</a>
          </nav>

          <div className="ref-nav__actions">
            <button className="ref-login" type="button" onClick={onLogin}>Log in</button>
            <button
              className="ref-nav__cta ref-magnetic"
              type="button"
              onClick={onSignup}
              onMouseMove={handleMagneticMove}
              onMouseLeave={resetMagnetic}
            >
              Get started <span />
            </button>
          </div>

          <button
            className="ref-menu"
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>

        {mobileOpen && (
          <nav className="ref-mobile" aria-label="Mobile navigation">
            <a href="#platform" onClick={() => setMobileOpen(false)}>Live platform</a>
            <a href="#features" onClick={() => setMobileOpen(false)}>Capabilities</a>
            <a href="#assistant" onClick={() => setMobileOpen(false)}>AI assistant</a>
            <a href="#calculator" onClick={() => setMobileOpen(false)}>Calculator</a>
            <a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a>
            <button type="button" onClick={onLogin}>Log in</button>
            <button type="button" onClick={onSignup}>Get started</button>
          </nav>
        )}
      </header>

      <section className="ref-hero">
        <div className="ref-hero__glow" />
        <div className="ref-money-mascot" aria-hidden="true">
          <div className="ref-money-mascot__stage">
            <img
              className="ref-money-mascot__base"
              src="/images/caiakho-money-base.png"
              alt=""
            />
            <img
              className="ref-money-mascot__arm"
              src="/images/caiakho-money-arm.png"
              alt=""
            />
          </div>
        </div>
        <div className="ref-dot-scene" aria-hidden="true">
          {Array.from({ length: 42 }, (_, index) => {
            const angle = index * 2.39996
            const radius = Math.sqrt((index + 0.5) / 42) * 46
            const size = 2 + ((index * 17) % 8)

            return (
              <span
                className="ref-dot-scene__dot"
                key={index}
                style={{
                  '--dot-x': `${50 + Math.cos(angle) * radius * 0.9}%`,
                  '--dot-y': `${50 + Math.sin(angle) * radius}%`,
                  '--dot-size': `${size}px`,
                  '--dot-delay': `${(index * 137) % 2200}ms`,
                  '--dot-duration': `${3200 + ((index * 211) % 3200)}ms`,
                  '--dot-drift-x': `${-16 + ((index * 19) % 33)}px`,
                  '--dot-drift-y': `${-20 + ((index * 23) % 41)}px`,
                }}
              />
            )
          })}
        </div>
        <div className="ref-container ref-hero__copy">
          <div className="ref-eyebrow ref-stagger ref-delay-1">
            <span>NEW 2.0</span>
            Smart budgets and real-time expense intelligence
            <ArrowUpRight />
          </div>
          <h1 className="ref-stagger ref-delay-2">
            Budgeting built for <mark>everyday clarity.</mark>
          </h1>
          <p className="ref-stagger ref-delay-3">
            Track expenses, set purposeful budgets and use AI guidance to understand
            what you can spend, save and improve.
          </p>
          <div className="ref-hero__form ref-stagger ref-delay-4">
            <ReceiptText />
            <input aria-label="Email address" type="email" placeholder="Enter your email..." />
            <button
              className="ref-magnetic"
              type="button"
              onClick={onSignup}
              onMouseMove={handleMagneticMove}
              onMouseLeave={resetMagnetic}
            >
              Start for free <ArrowRight />
            </button>
          </div>
          <div className="ref-trust ref-stagger ref-delay-5">
            <button type="button" onClick={onSignup}><Play /> Explore Caiakho</button>
            <span>•</span><span>Free to start</span><span>•</span><span>Built for India</span>
          </div>
        </div>

        <div className="ref-container ref-platform" id="platform">
          <aside className="ref-float ref-float--left">
            <CircleCheck />
            <div><strong>Receipt organised</strong><small>Food • ₹500.00</small></div>
          </aside>
          <aside className="ref-float ref-float--right">
            <Sparkles />
            <div><strong>Health score updated</strong><small>85 / 100 today</small></div>
          </aside>

          <div className="ref-browser ref-reveal">
            <div className="ref-browser__top">
              <div className="ref-window-dots"><span /><span /><span /></div>
              <div className="ref-address">app.caiakho.com / budget</div>
              <div className="ref-live"><Zap /> Live budget</div>
            </div>

            <div className="ref-dashboard">
              <div className="ref-wallet">
                <div className="ref-wallet__head">
                  <div><small>Safe to spend</small><h3>December plan</h3></div>
                  <span className="ref-status"><i /> On track</span>
                </div>
                <div
                  className="ref-card"
                  onMouseMove={handleCardMove}
                  onMouseLeave={handleCardLeave}
                >
                  <span className="ref-card__glare" aria-hidden="true" />
                  <div className="ref-card__top">
                    <img src="/logo.jpeg" alt="" />
                    <span>CAIAKHO • VIRTUAL</span>
                  </div>
                  <strong>₹14,200.00</strong>
                  <div className="ref-card__bottom">
                    <div><small>Monthly income</small><b>₹30,000</b></div>
                    <div><small>Goal savings</small><b>₹6,000</b></div>
                    <CreditCard />
                  </div>
                </div>
                <div className="ref-spend">
                  <div><span>Monthly spending</span><b>₹18,420 / ₹25,000</b></div>
                  <div className="ref-progress"><span /></div>
                  <small>₹6,580 remaining</small>
                </div>
              </div>

              <div className="ref-feed">
                <div className="ref-feed__head">
                  <div><h3>Recent transactions</h3><small>December 2026</small></div>
                  <button type="button">All activity</button>
                </div>
                {[
                  ['FO', 'Food', '2 minutes ago', '₹500', 'Tracked'],
                  ['TR', 'Travel', '18 minutes ago', '₹842', 'Approved'],
                  ['SA', 'Shopping', '1 hour ago', '₹1,440', 'Review'],
                  ['UT', 'Utilities', '3 hours ago', '₹64', 'Tracked'],
                ].map(([code, name, time, amount, status]) => (
                  <div className="ref-transaction" key={name}>
                    <div className="ref-transaction__name"><b>{code}</b><span><strong>{name}</strong><small>{time}</small></span></div>
                    <span className="ref-transaction__status">{status}</span>
                    <strong>{amount}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ref-logo-strip">
        <p>Designed for modern personal and household finances</p>
        <div>
          {['STUDENT', 'HOSTEL', 'FAMILY', 'PROFESSIONAL', 'ROOMMATES'].map((item) => (
            <span key={item}><ShieldCheck /> {item}</span>
          ))}
        </div>
      </section>

      <section className="ref-section ref-container" id="features">
        <div className="ref-section__head ref-reveal">
          <span><i /> Autonomous finance engine</span>
          <h2>Clarity over every rupee.</h2>
          <p>Replace spreadsheets and guesswork with smart budgets, useful reports and grounded AI guidance.</p>
        </div>

        <div className="ref-bento">
          {features.map(({ icon: Icon, label, title, copy }, index) => (
            <article
              className={`ref-bento__card ref-bento__card--${index + 1} ref-reveal`}
              key={title}
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <div className="ref-bento__label"><Icon /> {label}</div>
              <h3>{title}</h3>
              <p>{copy}</p>
              {index === 0 && (
                <div className="ref-mini-chart">
                  {[42, 62, 48, 82, 58, 92, 68].map((height, i) => (
                    <span key={i} style={{ height: `${height}%` }} />
                  ))}
                </div>
              )}
              {index === 1 && (
                <div className="ref-template-preview">
                  <span>Student</span><span>Hostel</span><span>Family</span>
                </div>
              )}
              {index === 2 && (
                <div className="ref-avatar-stack"><b>A</b><b>M</b><b>S</b><span>+2</span></div>
              )}
              {index === 3 && (
                <div className="ref-assistant-preview">
                  <Sparkles />
                  <div><small>Caiakho assistant</small><strong>Food is your highest expense this month.</strong></div>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="ref-calculator" id="calculator">
        <div className="ref-container ref-calculator__grid">
          <div className="ref-calculator__copy ref-reveal">
            <span><i /> Budget clarity calculator</span>
            <h2>See where your money can go.</h2>
            <p>Estimate savings, monthly spending and hours saved by keeping your finances organised.</p>
            <label>Monthly income <b>₹{monthlySpend.toLocaleString('en-IN')}</b></label>
            <input type="range" min="10000" max="500000" step="5000" value={monthlySpend} onChange={(event) => setMonthlySpend(Number(event.target.value))} />
            <label>People in your household <b>{employees}</b></label>
            <input type="range" min="1" max="10" step="1" value={employees} onChange={(event) => setEmployees(Number(event.target.value))} />
          </div>
          <div className="ref-calculator__output ref-reveal">
            <div className="ref-calculator__total">
              <span>Projected annual impact</span>
              <strong>₹{(cashback + savings).toLocaleString('en-IN')}</strong>
              <small>per year</small>
            </div>
            <div className="ref-calculator__stats">
              <div><span>Budget savings</span><strong>₹{savings.toLocaleString('en-IN')}</strong></div>
              <div><span>Hours saved</span><strong>{hours} hrs</strong></div>
              <div><span>Cashback value</span><strong>₹{cashback.toLocaleString('en-IN')}</strong></div>
            </div>
            <button
              className="ref-magnetic"
              type="button"
              onClick={onSignup}
              onMouseMove={handleMagneticMove}
              onMouseLeave={resetMagnetic}
            >
              Get your budget report <ArrowRight />
            </button>
          </div>
        </div>
      </section>

      <section className="ref-testimonial ref-container ref-reveal" id="assistant">
        <div>
          <span>AI assistant spotlight</span>
          <blockquote>
            “Caiakho made my expenses easier to understand. I know exactly where my food spending changed and what to adjust next month.”
          </blockquote>
          <div className="ref-person"><b>AV</b><span><strong>Akhila Vydhyala</strong><small>Student budget user</small></span></div>
        </div>
        <div className="ref-testimonial__stats">
          <div><strong>85/100</strong><span>Financial health score</span></div>
          <div><strong>₹500</strong><span>Food budget remaining</span></div>
        </div>
      </section>

      <section className="ref-pricing" id="pricing">
        <div className="ref-container">
          <div className="ref-section__head ref-section__head--center ref-reveal">
            <span><i /> Transparent pricing</span>
            <h2>Simple plans, clear value.</h2>
            <div className="ref-billing">
              <button className={!annual ? 'active' : ''} type="button" onClick={() => setAnnual(false)}>Monthly</button>
              <button className={annual ? 'active' : ''} type="button" onClick={() => setAnnual(true)}>Annual <small>-20%</small></button>
            </div>
          </div>
          <div className="ref-pricing__grid">
            {[
              ['Starter', 'For individuals starting their budget.', '₹0', '/ month'],
              ['Growth', 'Full AI reports and household tools.', annual ? '₹399' : '₹499', '/ month'],
              ['Family', 'Shared budgets for families and roommates.', 'Custom', ''],
            ].map(([name, copy, price, unit], index) => (
              <article
                className={`${index === 1 ? 'featured ' : ''}ref-reveal`}
                key={name}
                style={{ transitionDelay: `${index * 70}ms` }}
              >
                {index === 1 && <b className="ref-popular">Most popular</b>}
                <h3>{name}</h3><p>{copy}</p>
                <div className="ref-price"><strong>{price}</strong><span>{unit}</span></div>
                <ul>
                  <li><Check /> Expense tracking</li>
                  <li><Check /> Budget templates</li>
                  <li><Check /> {index === 0 ? 'Monthly summary' : 'AI monthly report'}</li>
                  {index > 0 && <li><Check /> Expense split</li>}
                </ul>
                <button type="button" onClick={onSignup}>{index === 2 ? 'Talk to our team' : 'Get started'} <ChevronRight /></button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="ref-footer">
        <div className="ref-container ref-footer__top">
          <div>
            <a className="ref-brand" href="#"><img src="/logo.jpeg" alt="" /><span>Caiakho</span></a>
            <p>Smart expense tracking, regional budgets and AI guidance for clearer everyday finances.</p>
          </div>
          <div><h4>Product</h4><a href="#features">Expense tracking</a><a href="#features">Budget templates</a><a href="#assistant">AI assistant</a></div>
          <div><h4>Solutions</h4><a href="#features">Students</a><a href="#features">Families</a><a href="#features">Roommates</a></div>
          <div><h4>Company</h4><button type="button" onClick={onLogin}>Sign in</button><a href="#pricing">Pricing</a><a href="#assistant">Contact</a></div>
        </div>
        <div className="ref-container ref-footer__bottom">
          <span>© {new Date().getFullYear()} Caiakho. All rights reserved.</span>
          <span>Caiakho is a budgeting tool and does not provide investment advice.</span>
        </div>
      </footer>
    </div>
  )
}

export default ReferenceLanding
