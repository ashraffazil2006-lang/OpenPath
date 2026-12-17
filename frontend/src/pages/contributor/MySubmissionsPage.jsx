import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { getMySubmissions } from '../../api/resourceApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function MySubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await getMySubmissions();
        setSubmissions(data);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load your submissions.'));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <WorkspaceLayout
      eyebrow="Submissions"
      title="My Submitted Resources"
      subtitle="Track approval status, read reviewer feedback, and edit or resubmit resources when corrections are requested."
      actions={<Link to="/contributor/add-resource" className="op-btn op-btn-primary op-btn-sm">Submit New Resource</Link>}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {loading && <div className="op-panel"><p className="op-muted-sm">Loading submissions...</p></div>}

      {!loading && submissions.length === 0 && (
        <div className="op-empty-box"><span>No resources submitted yet.</span></div>
      )}

      <div className="op-stack">
        {submissions.map((res) => (
          <article key={res.id} className="op-panel">
            <div className="op-panel-head">
              <div>
                <div className="op-badge-row">
                  <span className={`op-badge op-status-${res.status.toLowerCase()}`}>{res.status}</span>
                  <span className="op-badge op-badge-teal">{res.format.replace('_', ' ')}</span>
                  <span className="op-badge op-badge-cream">{res.language}</span>
                  {res.published && <span className="op-badge op-badge-success">Published</span>}
                </div>
                <h2>{res.title}</h2>
                <p className="op-muted-sm">{res.topic} · {res.difficultyLevel} · {res.estimatedDurationMinutes} min</p>
              </div>
              <Link to={`/contributor/edit-resource/${res.id}`} className="op-btn op-btn-outline op-btn-sm">
                Edit & Resubmit
              </Link>
            </div>

            <p className="op-muted-sm">{res.description}</p>
            {res.reviewerFeedback && (
              <div className="op-feedback-box">
                <strong>Reviewer Feedback ({res.reviewerName || 'Reviewer'}):</strong> {res.reviewerFeedback}
              </div>
            )}
          </article>
        ))}
      </div>
    </WorkspaceLayout>
  );
}
