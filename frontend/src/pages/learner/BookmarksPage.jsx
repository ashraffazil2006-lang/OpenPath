import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { getMyBookmarks, removeBookmark } from '../../api/resourceApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadBookmarks() {
    setLoading(true);
    try {
      const data = await getMyBookmarks();
      setBookmarks(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load bookmarks.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookmarks();
  }, []);

  return (
    <WorkspaceLayout
      eyebrow="Saved Materials"
      title="My Bookmarks"
      subtitle="Quick access to approved resources you saved for later study."
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {loading && <div className="op-panel"><p className="op-muted-sm">Loading bookmarks...</p></div>}

      {!loading && bookmarks.length === 0 && (
        <div className="op-empty-box">
          <span>No bookmarks yet. Browse <Link to="/learner/explore">Explore Resources</Link> to save materials.</span>
        </div>
      )}

      <div className="op-card-grid op-card-grid-2">
        {bookmarks.map((bm) => (
          <article key={bm.id} className="op-panel">
            <div className="op-badge-row">
              <span className="op-badge op-badge-teal">{bm.resource.format.replace('_', ' ')}</span>
              <span className="op-badge op-badge-cream">{bm.resource.language}</span>
            </div>
            <h3><Link to={`/learner/resources/${bm.resource.id}`}>{bm.resource.title}</Link></h3>
            <p className="op-muted-sm">{bm.resource.description}</p>
            <div className="op-btn-row">
              <Link to={`/learner/resources/${bm.resource.id}`} className="op-btn op-btn-primary op-btn-xs">Open Reader</Link>
              <button
                type="button"
                className="op-btn op-btn-outline op-btn-xs"
                onClick={async () => {
                  await removeBookmark(bm.resource.id);
                  loadBookmarks();
                }}
              >
                Remove Bookmark
              </button>
            </div>
          </article>
        ))}
      </div>
    </WorkspaceLayout>
  );
}
