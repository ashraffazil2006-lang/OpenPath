import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { searchApprovedResources } from '../../api/resourceApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function PublishedResourcesPage() {
  const [resources, setResources] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await searchApprovedResources({ page: 0, size: 50 });
        setResources(data.content || []);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load published resources.'));
      }
    }
    load();
  }, []);

  return (
    <WorkspaceLayout
      eyebrow="Live Catalogue"
      title="Published Resources"
      subtitle="All resources below passed metadata and accessibility verification and are visible to learners."
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      <div className="op-card-grid op-card-grid-2">
        {resources.map((r) => (
          <article key={r.id} className="op-panel">
            <div className="op-badge-row">
              <span className="op-badge op-badge-success">Published</span>
              <span className="op-badge op-badge-teal">{r.language}</span>
              <span className="op-badge op-badge-cream">{r.format.replace('_', ' ')}</span>
            </div>
            <h2>{r.title}</h2>
            <p className="op-muted-sm">
              Topic: {r.topic} · {r.viewCount} views · {r.averageRating.toFixed(1)}★ ({r.ratingCount} ratings)
            </p>
            <Link to={`/reviewer/review/${r.id}`} className="op-btn op-btn-outline op-btn-xs">
              Re-open Audit
            </Link>
          </article>
        ))}
      </div>
    </WorkspaceLayout>
  );
}
