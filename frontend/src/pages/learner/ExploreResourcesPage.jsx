import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import {
  addBookmark,
  getRecommendations,
  removeBookmark,
  searchApprovedResources,
} from '../../api/resourceApi';
import { getApiErrorMessage } from '../../utils/apiError';

const FORMATS = ['', 'PDF', 'TEXT_TUTORIAL', 'VIDEO', 'BOOK', 'ARTICLE', 'AUDIO', 'WEBSITE', 'PRACTICE'];
const LEVELS = ['', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

export default function ExploreResourcesPage() {
  const [filters, setFilters] = useState({
    q: '',
    topic: '',
    language: '',
    difficulty: '',
    format: '',
    maxDuration: '',
    maxFileSizeKb: '',
    lowBandwidthOnly: false,
    requireCaptions: false,
    requireTranscripts: false,
    requireKeyboardNav: false,
    minRating: '',
    sortBy: 'newest',
    page: 0,
  });

  const [pageData, setPageData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadCatalog(currentFilters = filters) {
    setLoading(true);
    setError('');
    try {
      const cleanParams = {
        sortBy: currentFilters.sortBy,
        page: currentFilters.page,
        size: 8,
        lowBandwidthOnly: currentFilters.lowBandwidthOnly,
        requireCaptions: currentFilters.requireCaptions,
        requireTranscripts: currentFilters.requireTranscripts,
        requireKeyboardNav: currentFilters.requireKeyboardNav,
      };
      if (currentFilters.q) cleanParams.q = currentFilters.q;
      if (currentFilters.topic) cleanParams.topic = currentFilters.topic;
      if (currentFilters.language) cleanParams.language = currentFilters.language;
      if (currentFilters.difficulty) cleanParams.difficulty = currentFilters.difficulty;
      if (currentFilters.format) cleanParams.format = currentFilters.format;
      if (currentFilters.maxDuration) cleanParams.maxDuration = Number(currentFilters.maxDuration);
      if (currentFilters.maxFileSizeKb) cleanParams.maxFileSizeKb = Number(currentFilters.maxFileSizeKb);
      if (currentFilters.minRating) cleanParams.minRating = Number(currentFilters.minRating);

      const [catalog, recs] = await Promise.all([
        searchApprovedResources(cleanParams),
        getRecommendations(),
      ]);
      setPageData(catalog);
      setRecommendations(recs);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load approved resources.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog(filters);
  }, [filters.page, filters.sortBy]);

  function handleSubmit(e) {
    e.preventDefault();
    const updated = { ...filters, page: 0 };
    setFilters(updated);
    loadCatalog(updated);
  }

  async function handleToggleBookmark(res) {
    try {
      if (res.bookmarked) {
        await removeBookmark(res.id);
      } else {
        await addBookmark(res.id);
      }
      loadCatalog(filters);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update bookmark.'));
    }
  }

  async function handleDownloadOfflineCatalogue() {
    try {
      const fullCatalog = await searchApprovedResources({ page: 0, size: 50, sortBy: filters.sortBy });
      const rows = fullCatalog.content || [];
      const header = 'Title,Topic,Language,Difficulty,Format,DurationMin,SizeKb,LowBandwidth,Captions,Transcript,KeyboardNav,URL,License\n';
      const csvBody = rows.map((r) => [
        r.title, r.topic, r.language, r.difficultyLevel, r.format,
        r.estimatedDurationMinutes, r.fileSizeKb ?? '',
        r.lowBandwidthFriendly, r.hasCaptions, r.hasTranscript, r.keyboardNavigable,
        r.resourceUrl, r.contentLicense || '',
      ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');

      const blob = new Blob([header + csvBody], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'openpath-offline-catalogue.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not download offline catalogue.'));
    }
  }

  return (
    <WorkspaceLayout
      eyebrow="Personalized Discovery"
      title="Explore Verified Resources"
      subtitle="Only reviewer-approved resources appear here. Filter by language, bandwidth, format, and accessibility support."
      actions={(
        <button type="button" className="op-btn op-btn-outline op-btn-sm" onClick={handleDownloadOfflineCatalogue}>
          <i className="bi bi-download" aria-hidden="true"></i>
          Download Offline Catalogue (CSV)
        </button>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

      {/* Personalized Rule-Based Recommendations */}
      {recommendations.length > 0 && (
        <section className="op-panel" aria-label="Personalized recommendations">
          <div className="op-panel-head">
            <h2>Recommended For Your Preferences</h2>
            <Link to="/learner/preferences" className="op-link-sm">Edit preferences</Link>
          </div>
          <div className="op-card-grid op-card-grid-3">
            {recommendations.slice(0, 3).map((rec) => (
              <article key={rec.resource.id} className="op-subcard">
                <div className="op-badge-row">
                  <span className="op-badge op-badge-teal">{rec.resource.language}</span>
                  <span className="op-badge op-badge-cream">{rec.resource.difficultyLevel}</span>
                </div>
                <h3>
                  <Link to={`/learner/resources/${rec.resource.id}`}>{rec.resource.title}</Link>
                </h3>
                <ul className="op-why-list">
                  {rec.matchReasons.map((reason) => (
                    <li key={reason}><i className="bi bi-check2-circle" aria-hidden="true"></i> {reason}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Search & Server-Side Filter Bar */}
      <form className="op-panel" onSubmit={handleSubmit}>
        <div className="op-filter-grid">
          <div className="op-field">
            <label htmlFor="flt-q">Search keyword</label>
            <input
              id="flt-q"
              className="op-input"
              placeholder="e.g. Java, OOP, Spring..."
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            />
          </div>
          <div className="op-field">
            <label htmlFor="flt-topic">Topic</label>
            <input
              id="flt-topic"
              className="op-input"
              placeholder="e.g. Java"
              value={filters.topic}
              onChange={(e) => setFilters({ ...filters, topic: e.target.value })}
            />
          </div>
          <div className="op-field">
            <label htmlFor="flt-lang">Language</label>
            <input
              id="flt-lang"
              className="op-input"
              placeholder="e.g. Telugu, English"
              value={filters.language}
              onChange={(e) => setFilters({ ...filters, language: e.target.value })}
            />
          </div>
          <div className="op-field">
            <label htmlFor="flt-diff">Difficulty</label>
            <select
              id="flt-diff"
              className="op-input op-select"
              value={filters.difficulty}
              onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            >
              {LEVELS.map((lv) => <option key={lv} value={lv}>{lv || 'All levels'}</option>)}
            </select>
          </div>
          <div className="op-field">
            <label htmlFor="flt-fmt">Format</label>
            <select
              id="flt-fmt"
              className="op-input op-select"
              value={filters.format}
              onChange={(e) => setFilters({ ...filters, format: e.target.value })}
            >
              {FORMATS.map((fmt) => <option key={fmt} value={fmt}>{fmt ? fmt.replace('_', ' ') : 'All formats'}</option>)}
            </select>
          </div>
          <div className="op-field">
            <label htmlFor="flt-dur">Max duration (min)</label>
            <input
              id="flt-dur"
              type="number"
              min="1"
              className="op-input"
              placeholder="e.g. 45"
              value={filters.maxDuration}
              onChange={(e) => setFilters({ ...filters, maxDuration: e.target.value })}
            />
          </div>
          <div className="op-field">
            <label htmlFor="flt-size">Max size (KB)</label>
            <input
              id="flt-size"
              type="number"
              min="1"
              className="op-input"
              placeholder="e.g. 500"
              value={filters.maxFileSizeKb}
              onChange={(e) => setFilters({ ...filters, maxFileSizeKb: e.target.value })}
            />
          </div>
          <div className="op-field">
            <label htmlFor="flt-sort">Sort by</label>
            <select
              id="flt-sort"
              className="op-input op-select"
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value, page: 0 })}
            >
              <option value="newest">Newest</option>
              <option value="rating">Highest Rated</option>
              <option value="duration">Shortest Duration</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="op-checkbox-row">
          <label><input type="checkbox" checked={filters.lowBandwidthOnly} onChange={(e) => setFilters({ ...filters, lowBandwidthOnly: e.target.checked })} /> Low-bandwidth friendly</label>
          <label><input type="checkbox" checked={filters.requireCaptions} onChange={(e) => setFilters({ ...filters, requireCaptions: e.target.checked })} /> Has captions</label>
          <label><input type="checkbox" checked={filters.requireTranscripts} onChange={(e) => setFilters({ ...filters, requireTranscripts: e.target.checked })} /> Has transcript</label>
          <label><input type="checkbox" checked={filters.requireKeyboardNav} onChange={(e) => setFilters({ ...filters, requireKeyboardNav: e.target.checked })} /> Keyboard navigable</label>
        </div>

        <div className="op-btn-row">
          <button type="submit" className="op-btn op-btn-primary op-btn-sm">Apply Filters</button>
          <button
            type="button"
            className="op-btn op-btn-outline op-btn-sm"
            onClick={() => {
              const reset = {
                q: '', topic: '', language: '', difficulty: '', format: '',
                maxDuration: '', maxFileSizeKb: '', lowBandwidthOnly: false,
                requireCaptions: false, requireTranscripts: false, requireKeyboardNav: false,
                minRating: '', sortBy: 'newest', page: 0,
              };
              setFilters(reset);
              loadCatalog(reset);
            }}
          >
            Reset
          </button>
        </div>
      </form>

      {/* Results List */}
      {loading && <div className="op-panel"><p className="op-muted-sm">Searching resources...</p></div>}

      {!loading && pageData && (
        <>
          <p className="op-muted-sm">Showing {pageData.content.length} of {pageData.totalElements} approved resources.</p>
          {pageData.content.length === 0 ? (
            <div className="op-empty-box">
              <span>No approved resources match those filters. Try widening language or format filters.</span>
            </div>
          ) : (
            <div className="op-card-grid op-card-grid-2">
              {pageData.content.map((res) => (
                <article key={res.id} className="op-panel op-resource-card">
                  <div className="op-badge-row">
                    <span className="op-badge op-badge-teal">{res.format.replace('_', ' ')}</span>
                    <span className="op-badge op-badge-cream">{res.language}</span>
                    <span className="op-badge op-badge-neutral">{res.difficultyLevel}</span>
                    {res.lowBandwidthFriendly && <span className="op-badge op-badge-success">Low Bandwidth</span>}
                  </div>
                  <h3>
                    <Link to={`/learner/resources/${res.id}`}>{res.title}</Link>
                  </h3>
                  <p className="op-muted-sm">{res.description}</p>
                  <div className="op-meta-strip">
                    <span><i className="bi bi-clock" aria-hidden="true"></i> {res.estimatedDurationMinutes} min</span>
                    {res.fileSizeKb && <span><i className="bi bi-hdd" aria-hidden="true"></i> {res.fileSizeKb} KB</span>}
                    <span><i className="bi bi-star-fill" aria-hidden="true"></i> {res.averageRating.toFixed(1)} ({res.ratingCount})</span>
                    <span><i className="bi bi-eye" aria-hidden="true"></i> {res.viewCount} views</span>
                  </div>
                  <div className="op-btn-row">
                    <Link to={`/learner/resources/${res.id}`} className="op-btn op-btn-primary op-btn-xs">
                      Open Reader & AI
                    </Link>
                    <button
                      type="button"
                      className="op-btn op-btn-outline op-btn-xs"
                      onClick={() => handleToggleBookmark(res)}
                    >
                      <i className={`bi ${res.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} aria-hidden="true"></i>
                      {res.bookmarked ? 'Bookmarked' : 'Bookmark'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {pageData.totalPages > 1 && (
            <div className="op-pager-bar">
              <button
                type="button"
                className="op-btn op-btn-outline op-btn-xs"
                disabled={filters.page <= 0}
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
              >
                Previous
              </button>
              <span>Page {pageData.page + 1} of {pageData.totalPages}</span>
              <button
                type="button"
                className="op-btn op-btn-outline op-btn-xs"
                disabled={filters.page + 1 >= pageData.totalPages}
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </WorkspaceLayout>
  );
}
