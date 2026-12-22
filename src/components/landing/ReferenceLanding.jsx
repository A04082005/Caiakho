import { useEffect, useRef, useState } from 'react'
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
import MagneticButton from '../common/MagneticButton'

const HERO_LINE_ONE = ['Budgeting', 'built', 'for']
const HERO_LINE_TWO = ['everyday', 'clarity.']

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

function ReferenceLanding({
  onLogin,
  onSignup,
  animationsReady = true,
  logoInFlight = false,
  navLogoRef = null,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [annual, setAnnual] = useState(true)
  const [navTucked, setNavTucked] = useState(false)
  const [monthlySpend, setMonthlySpend] = useState(120000)
  const [employees, setEmployees] = useState(85)
  const siteRef = useRef(null)
  const navRef = useRef(null)
  const heroRef = useRef(null)
  const heroGlowRef = useRef(null)
  const heroCopyRef = useRef(null)
  const sceneRef = useRef(null)
  const browserRef = useRef(null)
  const billingRef = useRef(null)
  const billingChipRef = useRef(null)
  const mobileOpenRef = useRef(mobileOpen)

  const annualSpend = monthlySpend * 12
  const cashback = Math.round(annualSpend * 0.015)
  const savings = Math.round(annualSpend * 0.03)
  const hours = Math.round(employees * 0.8)

  useEffect(() => {
    mobileOpenRef.current = mobileOpen
  }, [mobileOpen])

  useEffect(() => {
    const root = document.documentElement
    const site = siteRef.current
    if (!site) return undefined

    root.classList.add('enter-ready')

    const enterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-entered', '')
            enterObserver.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 }
    )

    site.querySelectorAll('[data-enter]:not([data-entered])').forEach((el) => {
      enterObserver.observe(el)
    })

    const storyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-story-active', 'true')
            storyObserver.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.18 }
    )

    site.querySelectorAll('[data-story]').forEach((el) => {
      storyObserver.observe(el)
    })

    const browserEl = browserRef.current
    let platformObserver
    if (browserEl) {
      platformObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            browserEl.setAttribute('data-platform-active', 'true')
            platformObserver.disconnect()
          }
        },
        { threshold: 0.12 }
      )
      platformObserver.observe(browserEl)
    }

    return () => {
      enterObserver.disconnect()
      storyObserver.disconnect()
      platformObserver?.disconnect()
      root.classList.remove('enter-ready')
    }
  }, [])

  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return undefined

    let inView = true
    const syncAsleep = () => {
      heroEl.toggleAttribute('data-asleep', !inView || document.hidden)
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      syncAsleep()
    })

    observer.observe(heroEl)
    document.addEventListener('visibilitychange', syncAsleep)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncAsleep)
      heroEl.removeAttribute('data-asleep')
    }
  }, [])

  useEffect(() => {
    const navEl = navRef.current
    if (!navEl) return undefined

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lastY = window.scrollY
    let ticking = false

    const updateNav = () => {
      ticking = false
      const currentY = window.scrollY
      navEl.classList.toggle('ref-nav--scrolled', currentY > 12)

      const delta = currentY - lastY
      if (Math.abs(delta) < 6) return
      lastY = currentY

      const platformEl = sceneRef.current
      const threshold = platformEl
        ? platformEl.getBoundingClientRect().top + currentY + 120
        : 240

      const shouldTuck =
        !motionQuery.matches &&
        !mobileOpenRef.current &&
        !navEl.querySelector(':focus-visible') &&
        currentY > threshold &&
        delta > 0

      setNavTucked(shouldTuck)
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(updateNav)
      }
    }

    const onMotionChange = () => {
      if (motionQuery.matches) setNavTucked(false)
    }

    updateNav()
    window.addEventListener('scroll', onScroll, { passive: true })
    motionQuery.addEventListener('change', onMotionChange)

    return () => {
      window.removeEventListener('scroll', onScroll)
      motionQuery.removeEventListener('change', onMotionChange)
    }
  }, [])

  useEffect(() => {
    const heroEl = heroRef.current
    const sceneEl = sceneRef.current
    const browserEl = browserRef.current
    const copyEl = heroCopyRef.current
    const glowEl = heroGlowRef.current
    if (!heroEl || !sceneEl || !browserEl || !copyEl) return undefined

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const wideQuery = window.matchMedia('(min-width: 768px)')
    const driftTargets = [
      copyEl.querySelector('.ref-eyebrow'),
      copyEl.querySelector('h1'),
      copyEl.querySelector('.ref-hero__lead'),
      copyEl.querySelector('.ref-hero__form'),
    ].filter(Boolean)

    const resetStyles = () => {
      browserEl.style.removeProperty('--frame-y')
      browserEl.style.removeProperty('--frame-rx')
      browserEl.style.removeProperty('--frame-scale')
      sceneEl.style.removeProperty('--platform-p')
      copyEl.style.removeProperty('opacity')
      driftTargets.forEach((el) => el.style.removeProperty('--scrub-y'))
      if (glowEl) {
        glowEl.style.removeProperty('--glow-y')
        glowEl.style.removeProperty('--glow-scale')
      }
    }

    let currentP = -1
    let targetP = 0
    let rafId = 0

    const getScrollDistance = () => {
      let top = 0
      for (let node = sceneEl; node; node = node.offsetParent) {
        top += node.offsetTop
      }
      return Math.max(320, top - 0.2 * window.innerHeight)
    }

    const applyProgress = (p) => {
      const wide = wideQuery.matches
      const startY = wide ? 40 : 18
      const startRx = wide ? 26 : 12
      const startScale = wide ? 0.84 : 0.94
      const endFade = wide ? 0.2 : 0.45
      const drifts = wide ? [-140, -96, -64, -40] : [-56, -40, -28, -18]
      const glowMaxY = wide ? 4 : 6

      const frameY = startY * (1 - p)
      const frameRx = startRx * (1 - p)
      const frameScale = startScale + (1 - startScale) * p

      browserEl.style.setProperty('--frame-y', `${frameY.toFixed(2)}px`)
      browserEl.style.setProperty('--frame-rx', `${frameRx.toFixed(2)}deg`)
      browserEl.style.setProperty('--frame-scale', frameScale.toFixed(4))
      sceneEl.style.setProperty('--platform-p', p.toFixed(4))

      const fadeProgress = p * p
      copyEl.style.opacity = String((1 - (1 - endFade) * fadeProgress).toFixed(3))

      driftTargets.forEach((el, index) => {
        el.style.setProperty('--scrub-y', `${(drifts[index] * p).toFixed(2)}px`)
      })

      if (glowEl) {
        glowEl.style.setProperty('--glow-y', `${(glowMaxY * p).toFixed(2)}%`)
        glowEl.style.setProperty('--glow-scale', (1 + 0.06 * p).toFixed(4))
      }
    }

    const tick = () => {
      rafId = 0
      if (motionQuery.matches) {
        resetStyles()
        return
      }
      const diff = targetP - currentP
      if (Math.abs(diff) < 0.001) {
        currentP = targetP
        applyProgress(currentP)
        return
      }
      currentP += diff * 0.16
      applyProgress(currentP)
      rafId = requestAnimationFrame(tick)
    }

    const syncTarget = (immediate = false) => {
      if (motionQuery.matches) {
        resetStyles()
        return
      }
      const distance = getScrollDistance()
      targetP = Math.max(0, Math.min(1, window.scrollY / distance))
      if (immediate || currentP < 0) {
        currentP = targetP
        applyProgress(currentP)
      } else if (!rafId) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const onScroll = () => syncTarget(false)
    const onResize = () => syncTarget(true)

    syncTarget(true)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    motionQuery.addEventListener('change', onResize)
    wideQuery.addEventListener('change', onResize)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      motionQuery.removeEventListener('change', onResize)
      wideQuery.removeEventListener('change', onResize)
    }
  }, [])

  useEffect(() => {
    const tabsEl = billingRef.current
    const chipEl = billingChipRef.current
    if (!tabsEl || !chipEl) return undefined

    const activeIndex = annual ? 1 : 0
    const updateChip = () => {
      const buttons = tabsEl.querySelectorAll('[role="tab"]')
      const activeBtn = buttons[activeIndex]
      if (!activeBtn) return
      const width = tabsEl.scrollWidth
      const height = tabsEl.clientHeight
      chipEl.style.width = `${width}px`
      const right = width - activeBtn.offsetLeft - activeBtn.offsetWidth
      const bottom = height - activeBtn.offsetTop - activeBtn.offsetHeight
      chipEl.style.clipPath = `inset(${activeBtn.offsetTop}px ${right}px ${bottom}px ${activeBtn.offsetLeft}px round 999px)`
      tabsEl.setAttribute('data-chip', 'true')
    }

    updateChip()
    const observer = new ResizeObserver(updateChip)
    observer.observe(tabsEl)
    return () => observer.disconnect()
  }, [annual])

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
    <div
      className="ref-site"
      ref={siteRef}
      data-hero-ready={animationsReady ? 'true' : 'false'}
      data-logo-in-flight={logoInFlight ? 'true' : 'false'}
    >
      <header
        className="ref-nav"
        ref={navRef}
        data-tucked={navTucked && !mobileOpen ? 'true' : 'false'}
        onFocus={() => setNavTucked(false)}
      >
        <div className="ref-nav__inner">
          <a className="ref-brand" href="#" aria-label="Caiakho home">
            <img ref={navLogoRef} src="/logo.jpeg" alt="" />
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
            <MagneticButton
              className="ref-nav__cta"
              type="button"
              onClick={onSignup}
            >
              Get started <span className="ref-nav__cta-indicator" />
            </MagneticButton>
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

      <section className="ref-hero" ref={heroRef}>
        <div className="ref-hero__veil" aria-hidden="true" />
        <div className="ref-hero__glow" ref={heroGlowRef} aria-hidden="true" />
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
        <div className="ref-container ref-hero__copy" ref={heroCopyRef}>
          <div className="ref-eyebrow">
            <span>NEW 2.0</span>
            Smart budgets and real-time expense intelligence
            <ArrowUpRight />
          </div>
          <h1>
            <span className="ts-hero-line">
              {HERO_LINE_ONE.map((word, index) => (
                <span key={word}>
                  {index > 0 ? ' ' : ''}
                  <span className="ts-word">
                    <span style={{ '--l': 0, '--w': index }}>{word}</span>
                  </span>
                </span>
              ))}
            </span>{' '}
            <span className="ts-hero-line">
              <mark>
                {HERO_LINE_TWO.map((word, index) => (
                  <span key={word}>
                    {index > 0 ? ' ' : ''}
                    <span className="ts-word">
                      <span style={{ '--l': 1, '--w': HERO_LINE_ONE.length + index }}>{word}</span>
                    </span>
                  </span>
                ))}
              </mark>
            </span>
          </h1>
          <p className="ref-hero__lead">
            Track expenses, set purposeful budgets and use AI guidance to understand
            what you can spend, save and improve.
          </p>
          <div className="ref-hero__form">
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
          <div className="ref-trust">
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

          <div className="ref-platform-scene" ref={sceneRef}>
            <div className="ref-platform-glow" aria-hidden="true" />
            <div className="ref-browser" ref={browserRef}>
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
        </div>
      </section>

      <section className="ref-logo-strip">
        <p data-enter="true" style={{ '--enter-i': 0 }}>Designed for modern personal and household finances</p>
        <div>
          {['STUDENT', 'HOSTEL', 'FAMILY', 'PROFESSIONAL', 'ROOMMATES'].map((item, index) => (
            <span key={item} data-enter="true" style={{ '--enter-i': index + 1 }}><ShieldCheck /> {item}</span>
          ))}
        </div>
      </section>

      <section className="ref-section ref-container" id="features">
        <div className="ref-section__head">
          <span data-enter="true" style={{ '--enter-i': 0 }}><i /> Autonomous finance engine</span>
          <h2 data-enter="true" style={{ '--enter-i': 1 }}>Clarity over every rupee.</h2>
          <p data-enter="true" style={{ '--enter-i': 2 }}>Replace spreadsheets and guesswork with smart budgets, useful reports and grounded AI guidance.</p>
        </div>

        <div className="ref-bento">
          {features.map(({ icon: Icon, label, title, copy }, index) => (
            <article
              className={`ref-bento__card ref-bento__card--${index + 1}`}
              key={title}
              data-enter="scale"
              data-story={index}
              style={{ '--enter-i': index }}
            >
              <div className="ref-bento__fx" aria-hidden="true">
                <i className="ref-bento__ring" />
                <i className="ref-bento__ring ref-bento__ring--outer" />
                <i className="ref-bento__line ref-bento__line--t" />
                <i className="ref-bento__line ref-bento__line--b" />
                <i className="ref-bento__line ref-bento__line--l" />
                <i className="ref-bento__line ref-bento__line--r" />
                <i className="ref-bento__mark ref-bento__mark--tl" />
                <i className="ref-bento__mark ref-bento__mark--tr" />
                <i className="ref-bento__mark ref-bento__mark--bl" />
                <i className="ref-bento__mark ref-bento__mark--br" />
              </div>
              <div className="ref-bento__label"><Icon /> {label}</div>
              <h3>{title}</h3>
              <p>{copy}</p>
              {index === 0 && (
                <div className="ref-mini-chart">
                  {[42, 62, 48, 82, 58, 92, 68].map((height, i) => (
                    <span
                      key={i}
                      className={height === 92 ? 'ref-mini-chart__peak' : undefined}
                      style={{ height: `${height}%`, '--bar-i': i }}
                    />
                  ))}
                </div>
              )}
              {index === 1 && (
                <div className="ref-template-preview">
                  <span style={{ '--pill-i': 0 }}>Student</span>
                  <span style={{ '--pill-i': 1 }}>Hostel</span>
                  <span style={{ '--pill-i': 2 }}>Family</span>
                </div>
              )}
              {index === 2 && (
                <div className="ref-avatar-stack">
                  <b style={{ '--av-i': 0 }}>A</b>
                  <b style={{ '--av-i': 1 }}>M</b>
                  <b style={{ '--av-i': 2 }}>S</b>
                  <span style={{ '--av-i': 3 }}>+2</span>
                </div>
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
          <div className="ref-calculator__copy">
            <span data-enter="true" style={{ '--enter-i': 0 }}><i /> Budget clarity calculator</span>
            <h2 data-enter="true" style={{ '--enter-i': 1 }}>See where your money can go.</h2>
            <p data-enter="true" style={{ '--enter-i': 2 }}>Estimate savings, monthly spending and hours saved by keeping your finances organised.</p>
            <label data-enter="true" style={{ '--enter-i': 3 }}>Monthly income <b>₹{monthlySpend.toLocaleString('en-IN')}</b></label>
            <input type="range" min="10000" max="500000" step="5000" value={monthlySpend} onChange={(event) => setMonthlySpend(Number(event.target.value))} />
            <label data-enter="true" style={{ '--enter-i': 4 }}>People in your household <b>{employees}</b></label>
            <input type="range" min="1" max="10" step="1" value={employees} onChange={(event) => setEmployees(Number(event.target.value))} />
          </div>
          <div className="ref-calculator__output" data-enter="scale" style={{ '--enter-i': 2 }}>
            <div className="ref-surface-glow" aria-hidden="true" />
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

      <section className="ref-testimonial ref-container" id="assistant" data-enter="scale">
        <div className="ref-surface-glow" aria-hidden="true" />
        <div>
          <span data-enter="true" style={{ '--enter-i': 0 }}>AI assistant spotlight</span>
          <blockquote data-enter="true" style={{ '--enter-i': 1 }}>
            “Caiakho made my expenses easier to understand. I know exactly where my food spending changed and what to adjust next month.”
          </blockquote>
          <div className="ref-person" data-enter="true" style={{ '--enter-i': 2 }}><b>AV</b><span><strong>Akhila Vydhyala</strong><small>Student budget user</small></span></div>
        </div>
        <div className="ref-testimonial__stats">
          <div data-enter="scale" style={{ '--enter-i': 2 }}><strong>85/100</strong><span>Financial health score</span></div>
          <div data-enter="scale" style={{ '--enter-i': 3 }}><strong>₹500</strong><span>Food budget remaining</span></div>
        </div>
      </section>

      <section className="ref-pricing" id="pricing">
        <div className="ref-container">
          <div className="ref-section__head ref-section__head--center">
            <span data-enter="true" style={{ '--enter-i': 0 }}><i /> Transparent pricing</span>
            <h2 data-enter="true" style={{ '--enter-i': 1 }}>Simple plans, clear value.</h2>
            <div className="ref-billing" ref={billingRef} role="tablist" aria-label="Billing interval" data-enter="true" style={{ '--enter-i': 2 }}>
              <span className="ref-billing__chip" aria-hidden="true"><span ref={billingChipRef} /></span>
              <button
                role="tab"
                aria-selected={!annual}
                className={!annual ? 'active' : ''}
                type="button"
                onClick={() => setAnnual(false)}
              >
                Monthly
              </button>
              <button
                role="tab"
                aria-selected={annual}
                className={annual ? 'active' : ''}
                type="button"
                onClick={() => setAnnual(true)}
              >
                Annual <small>-20%</small>
              </button>
            </div>
          </div>
          <div className="ref-pricing__grid">
            {[
              ['Starter', 'For individuals starting their budget.', '₹0', '/ month'],
              ['Growth', 'Full AI reports and household tools.', annual ? '₹399' : '₹499', '/ month'],
              ['Family', 'Shared budgets for families and roommates.', 'Custom', ''],
            ].map(([name, copy, price, unit], index) => (
              <article
                className={index === 1 ? 'featured' : ''}
                key={name}
                data-enter="scale"
                style={{ '--enter-i': index }}
              >
                {index === 1 && <b className="ref-popular">Most popular</b>}
                <h3>{name}</h3><p>{copy}</p>
                <div className="ref-price ref-tab-swap" key={`${name}-${annual}`}><strong>{price}</strong><span>{unit}</span></div>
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
          <div data-enter="true" style={{ '--enter-i': 0 }}>
            <a className="ref-brand" href="#"><img src="/logo.jpeg" alt="" /><span>Caiakho</span></a>
            <p>Smart expense tracking, regional budgets and AI guidance for clearer everyday finances.</p>
          </div>
          <div data-enter="true" style={{ '--enter-i': 1 }}><h4>Product</h4><a href="#features">Expense tracking</a><a href="#features">Budget templates</a><a href="#assistant">AI assistant</a></div>
          <div data-enter="true" style={{ '--enter-i': 2 }}><h4>Solutions</h4><a href="#features">Students</a><a href="#features">Families</a><a href="#features">Roommates</a></div>
          <div data-enter="true" style={{ '--enter-i': 3 }}><h4>Company</h4><button type="button" onClick={onLogin}>Sign in</button><a href="#pricing">Pricing</a><a href="#assistant">Contact</a></div>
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
