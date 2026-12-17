import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { getMyEnrollments, updateStepProgress } from '../../api/learningPathApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function LearningProgressPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadEnrollments() {
    setLoading(true);
    setError('');
    try {
      const data = await getMyEnrollments();
      setEnrollments(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load your enrollments.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEnrollments();
  }, []);

  async function handleToggleStep(enrollmentId, item) {
    setError('');
    try {
      const updated = await updateStepProgress(enrollmentId, item.pathItemId, !item.completed);
      setEnrollments((prev) => prev.map((e) => (e.id === enrollmentId ? updated : e)));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update step progress.'));
    }
  }

  return (
    <WorkspaceLayout
      eyebrow="Track Your Journey"
      title="My Learning Progress"
      subtitle="Mark each step complete as you finish it. Prerequisites must be completed in order."
      actions={<Link to="/learner/paths" className="op-btn op-btn-outline op-btn-sm">Browse Paths</Link>}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {loading && <div className="op-panel"><p className="op-muted-sm">Loading enrollments...</p></div>}

      {!loading && enrollments.length === 0 && (
        <div className="op-empty-box">
          <span>You have not enrolled in any learning paths yet. <Link to="/learner/paths">Explore learning paths</Link>.</span>
        </div>
      )}

      <div className="op-stack">
        {enrollments.map((enr) => (
          <article key={enr.id} className="op-panel">
            <div className="op-panel-head">
              <div>
                <h2>{enr.learningPathTitle}</h2>
                <p className="op-muted-sm">
                  {enr.topic} · {enr.language} · {enr.completedSteps} of {enr.totalSteps} steps completed
                </p>
              </div>
              <span className={`op-badge ${enr.status === 'COMPLETED' ? 'op-badge-success' : 'op-badge-teal'}`}>
                {enr.status} · {enr.progressPercentage}%
              </span>
            </div>

            <div className="op-progress-track" aria-label={`Progress ${enr.progressPercentage}%`}>
              <div className="op-progress-fill" style={{ width: `${enr.progressPercentage}%` }}></div>
            </div>

            <ul className="op-task-check-list">
              {enr.items.map((item) => (
                <li key={item.pathItemId} className="op-task-check-item">
                  <label className="op-check-label">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => handleToggleStep(enr.id, item)}
                    />
                    <span>
                      <strong>Step {item.stepOrder}:</strong>{' '}
                      <Link to={`/learner/resources/${item.resourceId}`}>{item.resourceTitle}</Link>{' '}
                      <span className="op-muted-sm">
                        ({item.estimatedDurationMinutes} min)
                        {item.prerequisiteTitle && ` · Requires: ${item.prerequisiteTitle}`}
                      </span>
                    </span>
                  </label>
                  <span className={`op-badge ${item.completed ? 'op-badge-success' : 'op-badge-neutral'}`}>
                    {item.completed ? 'Completed' : 'Pending'}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </WorkspaceLayout>
  );
}
