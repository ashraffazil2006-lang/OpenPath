import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../components/WorkspaceLayout';
import RoleAccessCheck from '../components/RoleAccessCheck';
import {
  getAccessibilityReport,
  getModerationReports,
  getPendingReviewQueue,
} from '../api/reviewerApi';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/apiError';

export default function ReviewerDashboard() {
  const { user } = useAuth();
  const [pending, setPending] = useState([]);
  const [report, setReport] = useState(null);
  const [openReports, setOpenReports] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [pendingList, reportData, modList] = await Promise.all([
          getPendingReviewQueue(),
          getAccessibilityReport(),
          getModerationReports('OPEN'),
        ]);
        setPending(pendingList);
        setReport(reportData);
        setOpenReports(modList);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load reviewer dashboard.'));
      }
    }
    load();
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'Reviewer';

  return (
    <WorkspaceLayout
      eyebrow="Reviewer Dashboard"
      title={`Welcome, ${firstName}.`}
      subtitle="Verify resource metadata, audit accessibility checklists before publishing, and monitor SDG 4 & SDG 10 access coverage."
      actions={(
        <>
          <Link to="/reviewer/queue" className="op-btn op-btn-primary op-btn-sm">
            Review Queue ({pending.length})
          </Link>
          <Link to="/reviewer/analytics" className="op-btn op-btn-outline op-btn-sm">
            SDG Analytics & CSV
          </Link>
        </>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

      {report && (
        <div className="op-kpi-grid">
          <div className="op-kpi-card">
            <div className="op-kpi-head">
              <span className="op-kpi-label">Pending Review</span>
              <span className="op-kpi-icon" aria-hidden="true"><i className="bi bi-inbox"></i></span>
            </div>
            <strong className="op-kpi-val">{report.pendingReviewResources}</strong>
            <span className="op-muted-sm">{report.changesRequestedResources} awaiting corrections</span>
          </div>
          <div className="op-kpi-card">
            <div className="op-kpi-head">
              <span className="op-kpi-label">Approved &amp; Published</span>
              <span className="op-kpi-icon" aria-hidden="true"><i className="bi bi-patch-check"></i></span>
            </div>
            <strong className="op-kpi-val">{report.approvedAndPublishedResources}</strong>
            <span className="op-muted-sm">{report.lowBandwidthApprovedResources} low-bandwidth friendly</span>
          </div>
          <div className="op-kpi-card">
            <div className="op-kpi-head">
              <span className="op-kpi-label">Views vs Completions</span>
              <span className="op-kpi-icon" aria-hidden="true"><i className="bi bi-bar-chart"></i></span>
            </div>
            <strong className="op-kpi-val">{report.totalResourceViews} / {report.totalLearningStepsCompleted}</strong>
            <span className="op-muted-sm">{report.totalLearningPathEnrollments} path enrollments</span>
          </div>
          <div className="op-kpi-card">
            <div className="op-kpi-head">
              <span className="op-kpi-label">Moderation Reports</span>
              <span className="op-kpi-icon" aria-hidden="true"><i className="bi bi-flag"></i></span>
            </div>
            <strong className="op-kpi-val">{openReports.length}</strong>
            <span className="op-muted-sm">Open community &amp; rating reports</span>
          </div>
        </div>
      )}

      <div className="op-two-col">
        <section className="op-panel">
          <div className="op-panel-head">
            <h2>Next in Review Queue</h2>
            <Link to="/reviewer/queue" className="op-link-sm">Open full queue</Link>
          </div>
          {pending.length === 0 ? (
            <p className="op-muted-sm">No resources currently waiting in the pending review queue.</p>
          ) : (
            <ul className="op-simple-list">
              {pending.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link to={`/reviewer/review/${r.id}`}><strong>{r.title}</strong></Link>
                  <span className="op-muted-sm"> — {r.language} · {r.format.replace('_', ' ')} · by {r.contributorName}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="op-panel">
          <div className="op-panel-head">
            <h2>SDG 4 & SDG 10 Alignment</h2>
            <Link to="/reviewer/analytics" className="op-link-sm">View full report</Link>
          </div>
          <p className="op-muted-sm">
            {report?.sdgNote || 'Analytics reflect recorded accessibility coverage, resource views, and learning progress separately.'}
          </p>
        </section>
      </div>

      <RoleAccessCheck />
    </WorkspaceLayout>
  );
}
