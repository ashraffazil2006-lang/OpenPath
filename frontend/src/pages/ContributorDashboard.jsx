import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../components/WorkspaceLayout';
import RoleAccessCheck from '../components/RoleAccessCheck';
import { getContributorRatings, getMySubmissions, getNotifications } from '../api/resourceApi';
import { listMyPaths } from '../api/learningPathApi';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/apiError';

export default function ContributorDashboard() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [paths, setPaths] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [subs, pathList, notifs, ratList] = await Promise.all([
          getMySubmissions(),
          listMyPaths(),
          getNotifications(),
          getContributorRatings(),
        ]);
        setSubmissions(subs);
        setPaths(pathList);
        setNotifications(notifs);
        setRatings(ratList);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load contributor dashboard.'));
      }
    }
    load();
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'Contributor';
  const approvedCount = submissions.filter((s) => s.status === 'APPROVED').length;
  const pendingCount = submissions.filter((s) => s.status === 'PENDING_REVIEW').length;
  const changesCount = submissions.filter((s) => s.status === 'CHANGES_REQUESTED').length;

  return (
    <WorkspaceLayout
      eyebrow="Contributor Dashboard"
      title={`Welcome, ${firstName}.`}
      subtitle="Submit accessible resources, build structured learning paths, and track reviewer feedback."
      actions={(
        <>
          <Link to="/contributor/add-resource" className="op-btn op-btn-primary op-btn-sm">Add Resource</Link>
          <Link to="/contributor/paths" className="op-btn op-btn-outline op-btn-sm">Path Builder</Link>
        </>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

      <div className="op-kpi-grid">
        <div className="op-kpi-card">
          <div className="op-kpi-head">
            <span className="op-kpi-label">Total Submissions</span>
            <span className="op-kpi-icon" aria-hidden="true"><i className="bi bi-journal-text"></i></span>
          </div>
          <strong className="op-kpi-val">{submissions.length}</strong>
          <span className="op-muted-sm">{approvedCount} approved &amp; published</span>
        </div>
        <div className="op-kpi-card">
          <div className="op-kpi-head">
            <span className="op-kpi-label">Pending Review</span>
            <span className="op-kpi-icon" aria-hidden="true"><i className="bi bi-hourglass-split"></i></span>
          </div>
          <strong className="op-kpi-val">{pendingCount}</strong>
          <span className="op-muted-sm">{changesCount} need corrections</span>
        </div>
        <div className="op-kpi-card">
          <div className="op-kpi-head">
            <span className="op-kpi-label">Learning Paths</span>
            <span className="op-kpi-icon" aria-hidden="true"><i className="bi bi-signpost-2"></i></span>
          </div>
          <strong className="op-kpi-val">{paths.length}</strong>
          <span className="op-muted-sm">Created roadmaps</span>
        </div>
        <div className="op-kpi-card">
          <div className="op-kpi-head">
            <span className="op-kpi-label">Learner Feedback</span>
            <span className="op-kpi-icon" aria-hidden="true"><i className="bi bi-star"></i></span>
          </div>
          <strong className="op-kpi-val">{ratings.length}</strong>
          <span className="op-muted-sm">Ratings received</span>
        </div>
      </div>

      <div className="op-two-col">
        <section className="op-panel">
          <div className="op-panel-head">
            <h2>Recent Submissions</h2>
            <Link to="/contributor/submissions" className="op-link-sm">View all</Link>
          </div>
          {submissions.length === 0 ? (
            <p className="op-muted-sm">No submissions yet. Click &ldquo;Add Resource&rdquo; to submit your first resource.</p>
          ) : (
            <ul className="op-simple-list">
              {submissions.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <strong>{s.title}</strong> — <span className={`op-badge op-status-${s.status.toLowerCase()}`}>{s.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="op-panel">
          <div className="op-panel-head">
            <h2>Reviewer Notifications</h2>
            <Link to="/contributor/feedback" className="op-link-sm">Open feedback</Link>
          </div>
          {notifications.length === 0 ? (
            <p className="op-muted-sm">No reviewer notifications yet.</p>
          ) : (
            <ul className="op-simple-list">
              {notifications.slice(0, 5).map((n) => (
                <li key={n.id}>
                  <strong>{n.title}:</strong> <span className="op-muted-sm">{n.message}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <RoleAccessCheck />
    </WorkspaceLayout>
  );
}
