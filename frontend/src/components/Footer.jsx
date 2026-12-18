import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="op-footer">
      <div className="op-container">
        <div className="op-footer-grid">
          <div className="op-footer-brand">
            <Logo />
            <p>
              An inclusive learning access platform for learners with different languages,
              connectivity speeds, devices and accessibility needs.
            </p>
          </div>

          <div className="op-footer-col">
            <h3>Platform</h3>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/register">Create account</Link></li>
              <li><Link to="/login">Sign in</Link></li>
            </ul>
          </div>

          <div className="op-footer-col">
            <h3>Learn More</h3>
            <ul>
              <li><Link to="/#problem">Why OpenPath</Link></li>
              <li><Link to="/#roles">User roles</Link></li>
              <li><Link to="/#workflow">Review workflow</Link></li>
            </ul>
          </div>

          <div className="op-footer-col">
            <h3>Built For Access</h3>
            <ul className="op-footer-facts">
              <li><i className="bi bi-translate" aria-hidden="true"></i> Multilingual &amp; low-bandwidth discovery</li>
              <li><i className="bi bi-universal-access" aria-hidden="true"></i> Reviewer-checked accessibility metadata</li>
              <li><i className="bi bi-shield-check" aria-hidden="true"></i> Secure JWT &amp; role-based access</li>
            </ul>
          </div>
        </div>

        <div className="op-footer-bottom">
          <span>© 2026 OpenPath · Your Goals. Your Pace. Your Path.</span>
          <span>TechForChange 2026</span>
        </div>
      </div>
    </footer>
  );
}
