import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { formatRole, getInitials, getRoleHome } from '../utils/roles';

/**
 * Top navigation bar.
 * Desktop: logo + section links + auth actions.
 * Mobile/tablet: logo + menu button that opens a stacked menu.
 */
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu whenever the page changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const onLandingPage = location.pathname === '/';
  const dashboardPath = user ? getRoleHome(user.role) : '/login';

  function handleLogout() {
    setMenuOpen(false);
    // Clear the JWT and user, then return to the login page.
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="op-nav">
      <div className="op-container op-nav-inner">
        <Logo />

        {onLandingPage && (
          <nav className="op-nav-links" aria-label="Landing page sections">
            <a href="#problem">Why OpenPath</a>
            <a href="#solution">Solution</a>
            <a href="#roles">Roles</a>
            <a href="#workflow">How it works</a>
          </nav>
        )}

        <div className="op-nav-actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="op-btn op-btn-outline op-btn-sm">
                Dashboard
              </Link>
              <span className="op-nav-user" title={`${user.name} (${formatRole(user.role)})`}>
                <span className="op-avatar op-avatar-sm" aria-hidden="true">{getInitials(user.name)}</span>
                <span className="op-nav-user-name">{user.name.split(' ')[0]}</span>
              </span>
              <button type="button" className="op-btn op-btn-ghost op-btn-sm" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="op-btn op-btn-ghost op-btn-sm">Sign in</Link>
              <Link to="/register" className="op-btn op-btn-primary op-btn-sm">Get started</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="op-nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="op-mobile-menu"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true"></i>
        </button>
      </div>

      {menuOpen && (
        <div id="op-mobile-menu" className="op-mobile-menu">
          <div className="op-container">
            {onLandingPage && (
              <nav className="op-mobile-links" aria-label="Landing page sections">
                <a href="#problem" onClick={() => setMenuOpen(false)}>Why OpenPath</a>
                <a href="#solution" onClick={() => setMenuOpen(false)}>Solution</a>
                <a href="#roles" onClick={() => setMenuOpen(false)}>Roles</a>
                <a href="#workflow" onClick={() => setMenuOpen(false)}>How it works</a>
              </nav>
            )}

            {isAuthenticated ? (
              <div className="op-mobile-actions">
                <div className="op-mobile-user">
                  <span className="op-avatar" aria-hidden="true">{getInitials(user.name)}</span>
                  <div>
                    <strong>{user.name}</strong>
                    <span>{formatRole(user.role)}</span>
                  </div>
                </div>
                <Link to={dashboardPath} className="op-btn op-btn-primary" onClick={() => setMenuOpen(false)}>
                  Go to dashboard
                </Link>
                <button type="button" className="op-btn op-btn-outline" onClick={handleLogout}>
                  Sign out
                </button>
              </div>
            ) : (
              <div className="op-mobile-actions">
                <Link to="/login" className="op-btn op-btn-outline" onClick={() => setMenuOpen(false)}>Sign in</Link>
                <Link to="/register" className="op-btn op-btn-primary" onClick={() => setMenuOpen(false)}>Get started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
