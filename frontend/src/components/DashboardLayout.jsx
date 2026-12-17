import { useAuth } from '../context/AuthContext';
import { formatDate, formatRole, getInitials } from '../utils/roles';
import RoleAccessCheck from './RoleAccessCheck';

const ROLE_ICONS = {
  LEARNER: 'bi-mortarboard',
  CONTRIBUTOR: 'bi-journal-plus',
  REVIEWER: 'bi-shield-check',
};

/**
 * Shared visual shell for the three role dashboards.
 * It shows only real Day 1 data (profile) and honest Day 2 placeholders.
 */
export default function DashboardLayout({ role, eyebrow, title, subtitle, children }) {
  const { user } = useAuth();
  const roleIcon = ROLE_ICONS[user.role] || 'bi-person';

  return (
    <section className="op-dashboard">
      <div className="op-container">
        <div className="op-dash-top">
          <div>
            <span className="op-eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <span className={`op-role-chip op-role-chip-${role.toLowerCase()}`}>
            <i className={`bi ${roleIcon}`} aria-hidden="true"></i>
            {formatRole(user.role)}
          </span>
        </div>

        <div className="op-day1-banner" role="note">
          <i className="bi bi-info-circle" aria-hidden="true"></i>
          <p>
            <strong>Day 1 foundation.</strong> Your account, secure sign-in and role-based access
            are live. The cards below are planned for Day 2 and do not contain sample or fake data.
          </p>
        </div>

        <div className="op-dash-grid">
          <aside className="op-profile-card" aria-labelledby="profile-title">
            <div className="op-profile-head">
              <span className="op-avatar op-avatar-lg" aria-hidden="true">{getInitials(user.name)}</span>
              <div>
                <h2 id="profile-title">{user.name}</h2>
                <p>{user.email}</p>
              </div>
            </div>

            <dl className="op-profile-list">
              <div>
                <dt>Role</dt>
                <dd>{formatRole(user.role)}</dd>
              </div>
              <div>
                <dt>Preferred language</dt>
                <dd>{user.preferredLanguage || 'English'}</dd>
              </div>
              <div>
                <dt>Member since</dt>
                <dd>{formatDate(user.createdAt)}</dd>
              </div>
            </dl>

            <div className="op-profile-note">
              <i className="bi bi-patch-check" aria-hidden="true"></i>
              <span>Signed in with a secure JWT session.</span>
            </div>
          </aside>

          <div className="op-dash-main">
            {children}
            <RoleAccessCheck />
          </div>
        </div>
      </div>
    </section>
  );
}
