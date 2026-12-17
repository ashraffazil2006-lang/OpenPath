import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatRole, getInitials } from '../utils/roles';

const ROLE_MENUS = {
  LEARNER: [
    { to: '/dashboard/learner', label: 'Dashboard', icon: 'bi-speedometer2' },
    { to: '/learner/explore', label: 'Explore Resources', icon: 'bi-compass' },
    { to: '/learner/paths', label: 'Learning Paths', icon: 'bi-signpost-split' },
    { to: '/learner/progress', label: 'My Progress', icon: 'bi-check2-square' },
    { to: '/learner/goals', label: 'Study Goals', icon: 'bi-bullseye' },
    { to: '/learner/tasks', label: 'Task Manager', icon: 'bi-list-check' },
    { to: '/learner/calendar', label: 'Calendar & Heatmap', icon: 'bi-calendar3' },
    { to: '/learner/community', label: 'Community Plans', icon: 'bi-people' },
    { to: '/learner/ai-companion', label: 'AI Companion', icon: 'bi-stars' },
    { to: '/learner/bookmarks', label: 'Bookmarks', icon: 'bi-bookmark-heart' },
    { to: '/learner/notifications', label: 'Notifications', icon: 'bi-bell' },
    { to: '/learner/preferences', label: 'Profile & Preferences', icon: 'bi-sliders' },
  ],
  CONTRIBUTOR: [
    { to: '/dashboard/contributor', label: 'Dashboard', icon: 'bi-speedometer2' },
    { to: '/contributor/add-resource', label: 'Add Resource', icon: 'bi-plus-square' },
    { to: '/contributor/submissions', label: 'My Submissions', icon: 'bi-folder2-open' },
    { to: '/contributor/accessibility-guide', label: 'Accessibility Checklist', icon: 'bi-universal-access-circle' },
    { to: '/contributor/paths', label: 'Learning-Path Builder', icon: 'bi-diagram-3' },
    { to: '/contributor/feedback', label: 'Feedback & Ratings', icon: 'bi-chat-left-text' },
  ],
  REVIEWER: [
    { to: '/dashboard/reviewer', label: 'Dashboard', icon: 'bi-speedometer2' },
    { to: '/reviewer/queue', label: 'Pending Review Queue', icon: 'bi-clipboard2-check' },
    { to: '/reviewer/decisions', label: 'Approvals & Corrections', icon: 'bi-patch-check' },
    { to: '/reviewer/published', label: 'Published Resources', icon: 'bi-globe2' },
    { to: '/reviewer/analytics', label: 'Analytics & SDG Reports', icon: 'bi-bar-chart-line' },
    { to: '/reviewer/moderation', label: 'Moderation Queue', icon: 'bi-flag' },
  ],
};

/**
 * Shared role workspace shell with responsive sidebar navigation on desktop
 * and horizontal scrollable pill navigation on tablet/mobile.
 */
export default function WorkspaceLayout({ eyebrow, title, subtitle, actions, children }) {
  const { user } = useAuth();
  const menu = ROLE_MENUS[user?.role] || [];

  return (
    <section className="op-workspace">
      <div className="op-container">
        <div className="op-workspace-grid">
          <aside className="op-sidebar" aria-label="Workspace navigation">
            <div className="op-sidebar-user">
              <span className="op-avatar" aria-hidden="true">{getInitials(user?.name)}</span>
              <div>
                <strong>{user?.name}</strong>
                <span>{formatRole(user?.role)} · {user?.preferredLanguage || 'English'}</span>
              </div>
            </div>

            <nav className="op-sidebar-nav">
              {menu.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `op-sidebar-link ${isActive ? 'op-sidebar-link-active' : ''}`}
                >
                  <i className={`bi ${item.icon}`} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </aside>

          <div className="op-workspace-main">
            <div className="op-workspace-head">
              <div>
                {eyebrow && <span className="op-eyebrow">{eyebrow}</span>}
                <h1>{title}</h1>
                {subtitle && <p className="op-workspace-sub">{subtitle}</p>}
              </div>
              {actions && <div className="op-workspace-actions">{actions}</div>}
            </div>

            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
