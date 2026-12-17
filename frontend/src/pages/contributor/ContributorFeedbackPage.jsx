import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import {
  getContributorRatings,
  getMySubmissions,
  getNotifications,
  markAllNotificationsRead,
} from '../../api/resourceApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function ContributorFeedbackPage() {
  const [submissions, setSubmissions] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const [subs, ratList, notifList] = await Promise.all([
        getMySubmissions(),
        getContributorRatings(),
        getNotifications(),
      ]);
      setSubmissions(subs);
      setRatings(ratList);
      setNotifications(notifList);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load feedback.'));
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <WorkspaceLayout
      eyebrow="Quality & Community"
      title="Reviewer Feedback & Learner Ratings"
      subtitle="Respond to reviewer correction requests and read learner reviews on your published materials."
      actions={notifications.some((n) => !n.read) && (
        <button
          type="button"
          className="op-btn op-btn-outline op-btn-sm"
          onClick={async () => {
            await markAllNotificationsRead();
            load();
          }}
        >
          Mark Notifications Read
        </button>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

      <div className="op-two-col">
        <section className="op-panel">
          <h2>Reviewer Decisions & Notes</h2>
          {submissions.filter((s) => s.reviewerFeedback).length === 0 ? (
            <p className="op-muted-sm">No reviewer feedback recorded yet.</p>
          ) : (
            <div className="op-stack">
              {submissions.filter((s) => s.reviewerFeedback).map((s) => (
                <article key={s.id} className="op-subcard">
                  <div className="op-panel-head">
                    <strong>{s.title}</strong>
                    <span className={`op-badge op-status-${s.status.toLowerCase()}`}>{s.status}</span>
                  </div>
                  <p className="op-muted-sm">{s.reviewerFeedback}</p>
                  <Link to={`/contributor/edit-resource/${s.id}`} className="op-link-sm">Edit & Resubmit</Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="op-panel">
          <h2>Learner Ratings & Reviews ({ratings.length})</h2>
          {ratings.length === 0 ? (
            <p className="op-muted-sm">No learner reviews on your resources yet.</p>
          ) : (
            <div className="op-stack">
              {ratings.map((r) => (
                <article key={r.id} className="op-subcard">
                  <strong>{r.resourceTitle} — {r.overallRating}/5</strong>
                  <p className="op-muted-sm">
                    By {r.learnerName} · Clarity {r.clarityRating}/5 · Accessibility {r.accessibilityExperience}/5
                  </p>
                  {r.writtenFeedback && <p>{r.writtenFeedback}</p>}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}
