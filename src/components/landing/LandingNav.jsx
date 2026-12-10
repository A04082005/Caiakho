import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function LandingNav({ onLogin, onSignup }) {
  return (
    <nav className="landing-nav" aria-label="Main navigation">
      <Link to="/" className="landing-brand" aria-label="Caiakho home">
        <img src="/logo.jpeg" alt="" />
        <span>Caiakho</span>
      </Link>

      <div className="landing-nav__actions">
        <button className="landing-nav__signin" onClick={onLogin}>
          Sign in
        </button>
        <button
          className="landing-button landing-button--black landing-nav__start"
          onClick={onSignup}
        >
          Get started <ArrowUpRight aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}

export default LandingNav
