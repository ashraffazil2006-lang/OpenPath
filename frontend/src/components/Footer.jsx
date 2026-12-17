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
              bandwidth, knowledge levels and accessibility needs.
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
            <h3>Explore</h3>
            <ul>
              <li><Link to="/#problem">Why OpenPath</Link></li>
              <li><Link to="/#roles">User roles</Link></li>
              <li><Link to="/#workflow">Business workflow</Link></li>
            </ul>
          </div>

          <div className="op-footer-col">
            <h3>Day 1 foundation</h3>
            <ul className="op-footer-facts">
              <li><i className="bi bi-shield-check" aria-hidden="true"></i> JWT + BCrypt authentication</li>
              <li><i className="bi bi-people" aria-hidden="true"></i> Three role-based dashboards</li>
              <li><i className="bi bi-database" aria-hidden="true"></i> Spring Boot + MySQL + React</li>
            </ul>
          </div>
        </div>

        <div className="op-footer-bottom">
          <span>© 2026 OpenPath. Your Goals. Your Pace. Your Path.</span>
          <span>Third-year B.Tech CSE hackathon project.</span>
        </div>
      </div>
    </footer>
  );
}
