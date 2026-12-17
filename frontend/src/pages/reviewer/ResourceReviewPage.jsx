import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { getResourceDetail } from '../../api/resourceApi';
import { getReviewHistory, submitAccessibilityReview } from '../../api/reviewerApi';
import { getApiErrorMessage } from '../../utils/apiError';

const CHECK_OPTIONS = ['YES', 'NO', 'NOT_APPLICABLE', 'UNKNOWN'];

export default function ResourceReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resource, setResource] = useState(null);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({
    metadataComplete: true,
    captionsStatus: 'NOT_APPLICABLE',
    transcriptsStatus: 'YES',
    keyboardNavigationStatus: 'YES',
    altTextStatus: 'YES',
    colorContrastStatus: 'YES',
    accessibleFormatStatus: 'YES',
    decision: 'APPROVED',
    feedback: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [detail, revHistory] = await Promise.all([
          getResourceDetail(id),
          getReviewHistory(id),
        ]);
        const r = detail.resource;
        setResource(r);
        setHistory(revHistory);
        setForm((prev) => ({
          ...prev,
          captionsStatus: r.hasCaptions ? 'YES' : 'NOT_APPLICABLE',
          transcriptsStatus: r.hasTranscript ? 'YES' : 'UNKNOWN',
          keyboardNavigationStatus: r.keyboardNavigable ? 'YES' : 'UNKNOWN',
          altTextStatus: r.altTextProvided ? 'YES' : 'UNKNOWN',
          colorContrastStatus: r.readableContrast ? 'YES' : 'UNKNOWN',
          accessibleFormatStatus: r.accessibleFormat ? 'YES' : 'NO',
        }));
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load resource for review.'));
      }
    }
    load();
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await submitAccessibilityReview(id, form);
      navigate('/reviewer/queue');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not submit review decision.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <WorkspaceLayout
      eyebrow="Independent Accessibility Audit"
      title={resource ? `Review: ${resource.title}` : 'Loading resource...'}
      subtitle="Contributor-reported details are shown separately on the left. Record your independent reviewer verification on the right."
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

      {resource && (
        <div className="op-two-col">
          {/* Contributor-Reported Metadata */}
          <section className="op-panel">
            <h2>Contributor-Reported Information</h2>
            <p className="op-muted-sm">Submitted by <strong>{resource.contributorName}</strong> · Current status: <strong>{resource.status}</strong></p>
            <ul className="op-simple-list">
              <li><strong>Description:</strong> {resource.description}</li>
              <li><strong>Topic / Language / Level:</strong> {resource.topic} · {resource.language} · {resource.difficultyLevel}</li>
              <li><strong>Format & Duration:</strong> {resource.format.replace('_', ' ')} · {resource.estimatedDurationMinutes} min</li>
              <li><strong>File size:</strong> {resource.fileSizeKb ? `${resource.fileSizeKb} KB` : 'Not specified'}</li>
              <li><strong>Low-bandwidth claim:</strong> {resource.lowBandwidthFriendly ? 'Yes' : 'No'}</li>
              <li><strong>License:</strong> {resource.contentLicense || 'Not provided'}</li>
              <li>
                <strong>URL:</strong>{' '}
                <a href={resource.resourceUrl} target="_blank" rel="noopener noreferrer">{resource.resourceUrl}</a>
              </li>
              <li><strong>Claimed Captions:</strong> {resource.hasCaptions ? 'Yes' : 'No'}</li>
              <li><strong>Claimed Transcript:</strong> {resource.hasTranscript ? 'Yes' : 'No'}</li>
              <li><strong>Claimed Keyboard Navigable:</strong> {resource.keyboardNavigable ? 'Yes' : 'No'}</li>
              <li><strong>Claimed Alt Text:</strong> {resource.altTextProvided ? 'Yes' : 'No'}</li>
              <li><strong>Claimed Readable Contrast:</strong> {resource.readableContrast ? 'Yes' : 'No'}</li>
              <li><strong>Claimed Accessible Format:</strong> {resource.accessibleFormat ? 'Yes' : 'No'}</li>
              {resource.accessibilityNotes && <li><strong>Contributor Notes:</strong> {resource.accessibilityNotes}</li>}
            </ul>

            {history.length > 0 && (
              <>
                <h3 className="op-subhead">Previous Reviews ({history.length})</h3>
                <ul className="op-simple-list">
                  {history.map((h) => (
                    <li key={h.id}>
                      <strong>{h.decision}</strong> by {h.reviewerName} — {h.feedback}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {/* Reviewer Verification Form */}
          <form className="op-panel" onSubmit={handleSubmit}>
            <h2>Reviewer-Checked Verification</h2>

            <label className="op-check-label">
              <input
                type="checkbox"
                checked={form.metadataComplete}
                onChange={(e) => setForm({ ...form, metadataComplete: e.target.checked })}
              />
              <span>All required metadata (title, topic, language, level, URL, duration) is complete & accurate</span>
            </label>

            <div className="op-filter-grid">
              {[
                ['captionsStatus', 'Captions'],
                ['transcriptsStatus', 'Transcripts'],
                ['keyboardNavigationStatus', 'Keyboard navigation'],
                ['altTextStatus', 'Alternative text for images'],
                ['colorContrastStatus', 'Readable colour contrast'],
                ['accessibleFormatStatus', 'Accessible document format'],
              ].map(([field, label]) => (
                <div className="op-field" key={field}>
                  <label htmlFor={`rev-${field}`}>{label}</label>
                  <select
                    id={`rev-${field}`}
                    className="op-input op-select"
                    value={form[field]}
                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  >
                    {CHECK_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="op-field">
              <label htmlFor="rev-decision">Review decision & publication eligibility</label>
              <select
                id="rev-decision"
                className="op-input op-select"
                value={form.decision}
                onChange={(e) => setForm({ ...form, decision: e.target.value })}
              >
                <option value="APPROVED">Approve & Publish</option>
                <option value="CHANGES_REQUESTED">Request Corrections (Do Not Publish)</option>
                <option value="REJECTED">Reject Submission</option>
              </select>
            </div>

            <div className="op-field">
              <label htmlFor="rev-feedback">Reviewer feedback (required for corrections/rejection)</label>
              <textarea
                id="rev-feedback"
                rows={3}
                className="op-input"
                placeholder="Explain what passed or what needs to be fixed..."
                value={form.feedback}
                onChange={(e) => setForm({ ...form, feedback: e.target.value })}
              />
            </div>

            <button type="submit" className="op-btn op-btn-primary op-btn-sm" disabled={submitting}>
              {submitting ? 'Saving review...' : 'Submit Verification Decision'}
            </button>
          </form>
        </div>
      )}
    </WorkspaceLayout>
  );
}
