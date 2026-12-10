import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function LandingFooter({ onLogin, onSignup }) {
  return (
    <footer className="landing-footer">
      <Link to="/" className="landing-brand" aria-label="Caiakho home">
        <img src="/logo.jpeg" alt="" />
        <span>Caiakho</span>
      </Link>
      <span className="landing-footer__copyright">© {new Date().getFullYear()} Caiakho</span>
      <div className="landing-footer__links">
        <a href="#features">Features</a>
        <button onClick={onLogin}>Sign in</button>
        <button onClick={onSignup}>Get started <ArrowUpRight aria-hidden="true" /></button>
      </div>
    </footer>
  )
}

export default LandingFooter
