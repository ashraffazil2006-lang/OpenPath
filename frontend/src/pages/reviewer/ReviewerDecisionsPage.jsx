import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { getReviewQueue } from '../../api/reviewerApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function ReviewerDecisionsPage() {
  const [changesRequested, setChangesRequested] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [chg, rej] = await Promise.all([
          getReviewQueue('CHANGES_REQUESTED'),
          getReviewQueue('REJECTED'),
        ]);
        setChangesRequested(chg);
        setRejected(rej);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load decisions.'));
      }
    }
    load();
  }, []);

  return (
    <WorkspaceLayout
      eyebrow="Publication Gate"
      title="Approvals & Correction Management"
      subtitle="Monitor resources waiting for contributor corrections or rejected from publication."
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

      <div className="op-two-col">
        <section className="op-panel">
          <h2>Changes Requested ({changesRequested.length})</h2>
          {changesRequested.length === 0 ? (
            <p className="op-muted-sm">No resources currently awaiting corrections.</p>
          ) : (
            <div className="op-stack">
              {changesRequested.map((r) => (
                <article key={r.id} className="op-subcard">
                  <strong>{r.title}</strong>
                  <p className="op-muted-sm">Contributor: {r.contributorName}</p>
                  <p className="op-muted-sm">Feedback: {r.reviewerFeedback}</p>
                  <Link to={`/reviewer/review/${r.id}`} className="op-link-sm">Re-review</Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="op-panel">
          <h2>Rejected Submissions ({rejected.length})</h2>
          {rejected.length === 0 ? (
            <p className="op-muted-sm">No rejected resources.</p>
          ) : (
            <div className="op-stack">
              {rejected.map((r) => (
                <article key={r.id} className="op-subcard">
                  <strong>{r.title}</strong>
                  <p className="op-muted-sm">Reason: {r.reviewerFeedback}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}
