import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import {
  getResourceDetail,
  submitResource,
  updateAndResubmitResource,
} from '../../api/resourceApi';
import { getApiErrorMessage, getApiFieldErrors } from '../../utils/apiError';

const FORMATS = ['PDF', 'TEXT_TUTORIAL', 'VIDEO', 'BOOK', 'ARTICLE', 'AUDIO', 'WEBSITE', 'PRACTICE'];
const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

export default function AddResourcePage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    topic: '',
    language: 'English',
    difficultyLevel: 'BEGINNER',
    format: 'TEXT_TUTORIAL',
    estimatedDurationMinutes: 25,
    resourceUrl: '',
    fileSizeKb: '',
    lowBandwidthFriendly: true,
    hasCaptions: false,
    hasTranscript: true,
    keyboardNavigable: true,
    altTextProvided: true,
    readableContrast: true,
    accessibleFormat: true,
    accessibilityNotes: '',
    contentLicense: 'Open Educational Resource / External Link',
  });
  const [reviewerFeedback, setReviewerFeedback] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    async function loadExisting() {
      try {
        const detail = await getResourceDetail(id);
        const r = detail.resource;
        setReviewerFeedback(r.reviewerFeedback || '');
        setForm({
          title: r.title || '',
          description: r.description || '',
          topic: r.topic || '',
          language: r.language || 'English',
          difficultyLevel: r.difficultyLevel || 'BEGINNER',
          format: r.format || 'TEXT_TUTORIAL',
          estimatedDurationMinutes: r.estimatedDurationMinutes || 25,
          resourceUrl: r.resourceUrl || '',
          fileSizeKb: r.fileSizeKb ?? '',
          lowBandwidthFriendly: Boolean(r.lowBandwidthFriendly),
          hasCaptions: Boolean(r.hasCaptions),
          hasTranscript: Boolean(r.hasTranscript),
          keyboardNavigable: Boolean(r.keyboardNavigable),
          altTextProvided: Boolean(r.altTextProvided),
          readableContrast: Boolean(r.readableContrast),
          accessibleFormat: Boolean(r.accessibleFormat),
          accessibilityNotes: r.accessibilityNotes || '',
          contentLicense: r.contentLicense || '',
        });
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load existing resource.'));
      }
    }
    loadExisting();
  }, [id, isEdit]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    const payload = {
      ...form,
      estimatedDurationMinutes: Number(form.estimatedDurationMinutes),
      fileSizeKb: form.fileSizeKb ? Number(form.fileSizeKb) : null,
    };

    try {
      if (isEdit) {
        await updateAndResubmitResource(id, payload);
      } else {
        await submitResource(payload);
      }
      navigate('/contributor/submissions');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not submit resource.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <WorkspaceLayout
      eyebrow="Resource Catalogue"
      title={isEdit ? 'Edit & Resubmit Resource' : 'Submit Educational Resource'}
      subtitle="All new and edited submissions enter Pending Review and must pass a Reviewer accessibility audit before learners can discover them."
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {reviewerFeedback && (
        <div className="op-alert op-alert-warning" role="status">
          <strong>Reviewer feedback:</strong> {reviewerFeedback}
        </div>
      )}

      <form className="op-panel" onSubmit={handleSubmit}>
        <div className="op-form-section">
          <h2>1. Basic Details</h2>
          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="res-title">Resource title</label>
              <input id="res-title" className="op-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              {fieldErrors.title && <p className="op-field-error">{fieldErrors.title}</p>}
            </div>
            <div className="op-field">
              <label htmlFor="res-topic">Topic</label>
              <input id="res-topic" className="op-input" placeholder="e.g. Java, SQL, Accessibility" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} required />
              {fieldErrors.topic && <p className="op-field-error">{fieldErrors.topic}</p>}
            </div>
            <div className="op-field">
              <label htmlFor="res-lang">Language</label>
              <input id="res-lang" className="op-input" placeholder="e.g. English, Telugu, Hindi" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="res-diff">Difficulty level</label>
              <select id="res-diff" className="op-input op-select" value={form.difficultyLevel} onChange={(e) => setForm({ ...form, difficultyLevel: e.target.value })}>
                {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          <div className="op-field">
            <label htmlFor="res-desc">Description</label>
            <textarea id="res-desc" rows={3} className="op-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            {fieldErrors.description && <p className="op-field-error">{fieldErrors.description}</p>}
          </div>
        </div>

        <div className="op-form-section">
          <h2>2. Format, Link &amp; Bandwidth</h2>
          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="res-fmt">Resource format</label>
              <select id="res-fmt" className="op-input op-select" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })}>
                {FORMATS.map((f) => <option key={f} value={f}>{f.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="op-field">
              <label htmlFor="res-dur">Estimated duration (minutes)</label>
              <input id="res-dur" type="number" min="1" className="op-input" value={form.estimatedDurationMinutes} onChange={(e) => setForm({ ...form, estimatedDurationMinutes: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="res-url">Resource URL (https://... or /samples/...)</label>
              <input id="res-url" className="op-input" placeholder="https://..." value={form.resourceUrl} onChange={(e) => setForm({ ...form, resourceUrl: e.target.value })} required />
              {fieldErrors.resourceUrl && <p className="op-field-error">{fieldErrors.resourceUrl}</p>}
            </div>
            <div className="op-field">
              <label htmlFor="res-size">File size (KB, optional)</label>
              <input id="res-size" type="number" min="1" className="op-input" placeholder="e.g. 180" value={form.fileSizeKb} onChange={(e) => setForm({ ...form, fileSizeKb: e.target.value })} />
            </div>
          </div>

          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="res-lic">Content license / permission note</label>
              <input id="res-lic" className="op-input" value={form.contentLicense} onChange={(e) => setForm({ ...form, contentLicense: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="res-anotes">Accessibility notes</label>
              <input id="res-anotes" className="op-input" value={form.accessibilityNotes} onChange={(e) => setForm({ ...form, accessibilityNotes: e.target.value })} placeholder="Mention captions, headings, screen-reader friendliness..." />
            </div>
          </div>
        </div>

        <div className="op-form-section">
          <h2>3. Accessibility Metadata</h2>
          <p className="op-muted-sm">Self-report what this resource supports before reviewer verification.</p>
          <div className="op-checkbox-row">
            <label><input type="checkbox" checked={form.lowBandwidthFriendly} onChange={(e) => setForm({ ...form, lowBandwidthFriendly: e.target.checked })} /> Low-bandwidth suitable</label>
            <label><input type="checkbox" checked={form.hasCaptions} onChange={(e) => setForm({ ...form, hasCaptions: e.target.checked })} /> Has captions</label>
            <label><input type="checkbox" checked={form.hasTranscript} onChange={(e) => setForm({ ...form, hasTranscript: e.target.checked })} /> Has transcript</label>
            <label><input type="checkbox" checked={form.keyboardNavigable} onChange={(e) => setForm({ ...form, keyboardNavigable: e.target.checked })} /> Keyboard navigable</label>
            <label><input type="checkbox" checked={form.altTextProvided} onChange={(e) => setForm({ ...form, altTextProvided: e.target.checked })} /> Alt text for images</label>
            <label><input type="checkbox" checked={form.readableContrast} onChange={(e) => setForm({ ...form, readableContrast: e.target.checked })} /> Readable color contrast</label>
            <label><input type="checkbox" checked={form.accessibleFormat} onChange={(e) => setForm({ ...form, accessibleFormat: e.target.checked })} /> Accessible document format</label>
          </div>
        </div>

        <button type="submit" className="op-btn op-btn-primary op-btn-sm" disabled={submitting}>
          {submitting ? 'Submitting...' : isEdit ? 'Save & Resubmit for Review' : 'Submit Resource for Review'}
        </button>
      </form>
    </WorkspaceLayout>
  );
}
