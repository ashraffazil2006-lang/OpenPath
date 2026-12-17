import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import PdfReaderWithAi from '../../components/PdfReaderWithAi';
import {
  addBookmark,
  getResourceDetail,
  getResourceRatings,
  rateResource,
  removeBookmark,
} from '../../api/resourceApi';
import { submitContentReport } from '../../api/communityApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function ResourceDetailPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [ratingForm, setRatingForm] = useState({
    overallRating: 5,
    clarityRating: 5,
    beginnerFriendliness: 5,
    practicalUsefulness: 5,
    accessibilityExperience: 5,
    writtenFeedback: '',
  });
  const [reportReason, setReportReason] = useState('');

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [detailData, ratingsData] = await Promise.all([
        getResourceDetail(id),
        getResourceRatings(id),
      ]);
      setDetail(detailData);
      setRatings(ratingsData);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load resource details.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [id]);

  async function handleBookmarkToggle() {
    if (!detail) return;
    try {
      if (detail.resource.bookmarked) {
        await removeBookmark(detail.resource.id);
      } else {
        await addBookmark(detail.resource.id);
      }
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update bookmark.'));
    }
  }

  async function handleRatingSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await rateResource(id, ratingForm);
      setMessage('Your rating and review were saved.');
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save rating.'));
    }
  }

  async function handleReport(targetType, targetId) {
    const reason = window.prompt('Describe the issue with this content (min 5 characters):', reportReason);
    if (!reason || reason.trim().length < 5) return;
    try {
      await submitContentReport({ targetType, targetId, reason: reason.trim() });
      setMessage('Report submitted for reviewer moderation.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not submit report.'));
    }
  }

  const res = detail?.resource;
  const review = detail?.latestReview;

  return (
    <WorkspaceLayout
      eyebrow="Resource Reader & Accessibility Details"
      title={res ? res.title : 'Loading resource...'}
      subtitle={res ? `${res.topic} · ${res.language} · ${res.difficultyLevel} · Contributed by ${res.contributorName}` : ''}
      actions={res && (
        <>
          <button type="button" className="op-btn op-btn-outline op-btn-sm" onClick={handleBookmarkToggle}>
            <i className={`bi ${res.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} aria-hidden="true"></i>
            {res.bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
          <button type="button" className="op-btn op-btn-ghost op-btn-sm" onClick={() => handleReport('RESOURCE', res.id)}>
            Report issue
          </button>
        </>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {message && <div className="op-alert op-alert-success" role="status">{message}</div>}
      {loading && <div className="op-panel"><p className="op-muted-sm">Loading resource...</p></div>}

      {!loading && res && (
        <>
          {/* Integrated Reader + Context-Aware AI Companion */}
          <PdfReaderWithAi resource={res} />

          {/* Clearly Distinguish Contributor-Reported Metadata vs Reviewer-Checked Verification */}
          <div className="op-two-col">
            <section className="op-panel">
              <h2>Contributor-Reported Metadata</h2>
              <ul className="op-simple-list">
                <li><strong>Captions:</strong> {res.hasCaptions ? 'Yes' : 'No'}</li>
                <li><strong>Transcript:</strong> {res.hasTranscript ? 'Yes' : 'No'}</li>
                <li><strong>Keyboard Navigable:</strong> {res.keyboardNavigable ? 'Yes' : 'No'}</li>
                <li><strong>Alt Text Provided:</strong> {res.altTextProvided ? 'Yes' : 'No'}</li>
                <li><strong>Readable Contrast:</strong> {res.readableContrast ? 'Yes' : 'No'}</li>
                <li><strong>Accessible Format:</strong> {res.accessibleFormat ? 'Yes' : 'No'}</li>
                <li><strong>Low-Bandwidth Friendly:</strong> {res.lowBandwidthFriendly ? 'Yes' : 'No'} ({res.fileSizeKb || 'N/A'} KB)</li>
              </ul>
            </section>

            <section className="op-panel">
              <h2>Reviewer-Verified Accessibility Audit</h2>
              {review ? (
                <ul className="op-simple-list">
                  <li><strong>Verified by:</strong> {review.reviewerName} ({review.decision})</li>
                  <li><strong>Metadata Complete:</strong> {review.metadataComplete ? 'Yes' : 'No'}</li>
                  <li><strong>Captions:</strong> {review.captionsStatus}</li>
                  <li><strong>Transcripts:</strong> {review.transcriptsStatus}</li>
                  <li><strong>Keyboard Navigation:</strong> {review.keyboardNavigationStatus}</li>
                  <li><strong>Alt Text:</strong> {review.altTextStatus}</li>
                  <li><strong>Color Contrast:</strong> {review.colorContrastStatus}</li>
                  <li><strong>Accessible Format:</strong> {review.accessibleFormatStatus}</li>
                  {review.feedback && <li><strong>Reviewer Note:</strong> {review.feedback}</li>}
                </ul>
              ) : (
                <p className="op-muted-sm">No reviewer audit attached yet.</p>
              )}
            </section>
          </div>

          {/* Alternative Approved Resources on Same Topic */}
          {detail.alternativeResources?.length > 0 && (
            <section className="op-panel">
              <h2>Alternative Resources on {res.topic}</h2>
              <p className="op-muted-sm">If this resource feels hard to follow, try another approved format or beginner guide:</p>
              <div className="op-card-grid op-card-grid-2">
                {detail.alternativeResources.map((alt) => (
                  <article key={alt.id} className="op-subcard">
                    <Link to={`/learner/resources/${alt.id}`}><strong>{alt.title}</strong></Link>
                    <p className="op-muted-sm">{alt.language} · {alt.difficultyLevel} · {alt.format.replace('_', ' ')} · {alt.estimatedDurationMinutes} min</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Learner Ratings & Reviews */}
          <div className="op-two-col">
            <section className="op-panel">
              <h2>Rate & Review This Resource</h2>
              <p className="op-muted-sm">Community ratings help other learners (separate from official reviewer approval). Submitting again updates your review.</p>
              <form onSubmit={handleRatingSubmit}>
                <div className="op-filter-grid">
                  {[
                    ['overallRating', 'Overall (1-5)'],
                    ['clarityRating', 'Explanation clarity'],
                    ['beginnerFriendliness', 'Beginner friendliness'],
                    ['practicalUsefulness', 'Practical usefulness'],
                    ['accessibilityExperience', 'Accessibility experience'],
                  ].map(([field, label]) => (
                    <div className="op-field" key={field}>
                      <label htmlFor={`rate-${field}`}>{label}</label>
                      <select
                        id={`rate-${field}`}
                        className="op-input op-select"
                        value={ratingForm[field]}
                        onChange={(e) => setRatingForm({ ...ratingForm, [field]: Number(e.target.value) })}
                      >
                        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
                      </select>
                    </div>
                  ))}
                </div>
                <div className="op-field">
                  <label htmlFor="rate-feedback">Written feedback</label>
                  <textarea
                    id="rate-feedback"
                    rows={3}
                    className="op-input"
                    placeholder="Share how clear, accessible, and helpful this resource was..."
                    value={ratingForm.writtenFeedback}
                    onChange={(e) => setRatingForm({ ...ratingForm, writtenFeedback: e.target.value })}
                  />
                </div>
                <button type="submit" className="op-btn op-btn-primary op-btn-sm">Save Rating</button>
              </form>
            </section>

            <section className="op-panel">
              <h2>Learner Reviews ({res.ratingCount} · Avg {res.averageRating.toFixed(1)}/5)</h2>
              {ratings.length === 0 ? (
                <p className="op-muted-sm">No learner reviews yet. Be the first to share feedback!</p>
              ) : (
                <ul className="op-review-list">
                  {ratings.map((r) => (
                    <li key={r.id} className="op-subcard">
                      <div className="op-panel-head">
                        <strong>{r.learnerName} · {r.overallRating}/5</strong>
                        <button
                          type="button"
                          className="op-btn op-btn-ghost op-btn-xs"
                          onClick={() => handleReport('RATING', r.id)}
                        >
                          Report
                        </button>
                      </div>
                      <p className="op-muted-sm">
                        Clarity {r.clarityRating}/5 · Beginner {r.beginnerFriendliness}/5 · Useful {r.practicalUsefulness}/5 · Access {r.accessibilityExperience}/5
                      </p>
                      {r.writtenFeedback && <p>{r.writtenFeedback}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </WorkspaceLayout>
  );
}
