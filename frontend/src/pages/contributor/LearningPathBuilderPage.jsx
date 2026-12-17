import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import {
  addPathItem,
  createLearningPath,
  deletePathItem,
  listMyPaths,
  updatePathItemPrerequisite,
} from '../../api/learningPathApi';
import { searchApprovedResources } from '../../api/resourceApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function LearningPathBuilderPage() {
  const [paths, setPaths] = useState([]);
  const [approvedResources, setApprovedResources] = useState([]);
  const [pathForm, setPathForm] = useState({
    title: '',
    description: '',
    topic: 'Java',
    language: 'English',
    difficultyLevel: 'BEGINNER',
  });
  const [stepForms, setStepForms] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadAll() {
    setError('');
    try {
      const [myPaths, resPage] = await Promise.all([
        listMyPaths(),
        searchApprovedResources({ page: 0, size: 50 }),
      ]);
      setPaths(myPaths);
      setApprovedResources(resPage.content || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load learning paths.'));
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreatePath(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await createLearningPath(pathForm);
      setMessage('Learning path created! Now add ordered approved resources below.');
      setPathForm({ ...pathForm, title: '', description: '' });
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not create learning path.'));
    }
  }

  function getStepForm(pathId, defaultOrder) {
    return stepForms[pathId] || {
      resourceId: approvedResources[0]?.id || '',
      stepOrder: defaultOrder,
      prerequisiteItemId: '',
      notes: '',
    };
  }

  async function handleAddStep(e, path) {
    e.preventDefault();
    setError('');
    setMessage('');
    const current = getStepForm(path.id, path.items.length + 1);
    try {
      await addPathItem(path.id, {
        resourceId: Number(current.resourceId),
        stepOrder: Number(current.stepOrder),
        prerequisiteItemId: current.prerequisiteItemId ? Number(current.prerequisiteItemId) : null,
        notes: current.notes,
      });
      setMessage('Step added to learning path.');
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not add step to learning path.'));
    }
  }

  return (
    <WorkspaceLayout
      eyebrow="Curriculum Design"
      title="Learning-Path Builder"
      subtitle="Create structured roadmaps from approved resources and assign prerequisites (circular or cross-path prerequisites are blocked)."
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {message && <div className="op-alert op-alert-success" role="status">{message}</div>}

      <form className="op-panel" onSubmit={handleCreatePath}>
        <h2>Create New Learning Path</h2>
        <div className="op-filter-grid">
          <div className="op-field">
            <label htmlFor="lp-title">Roadmap title</label>
            <input id="lp-title" className="op-input" placeholder="e.g. Java Fundamentals to Spring Boot" value={pathForm.title} onChange={(e) => setPathForm({ ...pathForm, title: e.target.value })} required />
          </div>
          <div className="op-field">
            <label htmlFor="lp-topic">Topic</label>
            <input id="lp-topic" className="op-input" value={pathForm.topic} onChange={(e) => setPathForm({ ...pathForm, topic: e.target.value })} required />
          </div>
          <div className="op-field">
            <label htmlFor="lp-lang">Language</label>
            <input id="lp-lang" className="op-input" value={pathForm.language} onChange={(e) => setPathForm({ ...pathForm, language: e.target.value })} required />
          </div>
          <div className="op-field">
            <label htmlFor="lp-diff">Difficulty</label>
            <select id="lp-diff" className="op-input op-select" value={pathForm.difficultyLevel} onChange={(e) => setPathForm({ ...pathForm, difficultyLevel: e.target.value })}>
              <option value="BEGINNER">BEGINNER</option>
              <option value="INTERMEDIATE">INTERMEDIATE</option>
              <option value="ADVANCED">ADVANCED</option>
            </select>
          </div>
        </div>
        <div className="op-field">
          <label htmlFor="lp-desc">Description</label>
          <textarea id="lp-desc" rows={2} className="op-input" value={pathForm.description} onChange={(e) => setPathForm({ ...pathForm, description: e.target.value })} required />
        </div>
        <button type="submit" className="op-btn op-btn-primary op-btn-sm">Create Learning Path</button>
      </form>

      <div className="op-stack">
        {paths.map((path) => {
          const sf = getStepForm(path.id, path.items.length + 1);
          return (
            <article key={path.id} className="op-panel">
              <h2>{path.title}</h2>
              <p className="op-muted-sm">{path.topic} · {path.language} · {path.totalSteps} steps</p>

              {path.items.length > 0 && (
                <ul className="op-task-check-list">
                  {path.items.map((item) => (
                    <li key={item.id} className="op-task-row">
                      <div>
                        <strong>Step {item.stepOrder}: {item.resourceTitle}</strong>
                        <p className="op-muted-sm">
                          Prerequisite: {item.prerequisiteTitle || 'None'}
                        </p>
                      </div>
                      <div className="op-btn-row">
                        <select
                          aria-label={`Prerequisite for ${item.resourceTitle}`}
                          className="op-input op-select op-select-sm"
                          value={item.prerequisiteItemId || ''}
                          onChange={async (e) => {
                            setError('');
                            try {
                              await updatePathItemPrerequisite(path.id, item.id, e.target.value || null);
                              await loadAll();
                            } catch (err) {
                              setError(getApiErrorMessage(err, 'Invalid prerequisite selection.'));
                            }
                          }}
                        >
                          <option value="">No prerequisite</option>
                          {path.items.map((other) => (
                            <option key={other.id} value={other.id}>
                              Step {other.stepOrder}: {other.resourceTitle}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="op-btn op-btn-ghost op-btn-xs"
                          onClick={async () => {
                            setError('');
                            try {
                              await deletePathItem(path.id, item.id);
                              await loadAll();
                            } catch (err) {
                              setError(getApiErrorMessage(err, 'Could not remove step.'));
                            }
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <form className="op-subcard" onSubmit={(e) => handleAddStep(e, path)}>
                <h3>Add Ordered Approved Resource</h3>
                <div className="op-filter-grid">
                  <div className="op-field">
                    <label>Approved resource</label>
                    <select
                      className="op-input op-select"
                      value={sf.resourceId}
                      onChange={(e) => setStepForms({ ...stepForms, [path.id]: { ...sf, resourceId: e.target.value } })}
                      required
                    >
                      <option value="">Select resource...</option>
                      {approvedResources.map((r) => (
                        <option key={r.id} value={r.id}>{r.title} ({r.language})</option>
                      ))}
                    </select>
                  </div>
                  <div className="op-field">
                    <label>Step order</label>
                    <input
                      type="number"
                      min="1"
                      className="op-input"
                      value={sf.stepOrder}
                      onChange={(e) => setStepForms({ ...stepForms, [path.id]: { ...sf, stepOrder: e.target.value } })}
                      required
                    />
                  </div>
                  <div className="op-field">
                    <label>Prerequisite step (optional)</label>
                    <select
                      className="op-input op-select"
                      value={sf.prerequisiteItemId}
                      onChange={(e) => setStepForms({ ...stepForms, [path.id]: { ...sf, prerequisiteItemId: e.target.value } })}
                    >
                      <option value="">None</option>
                      {path.items.map((it) => (
                        <option key={it.id} value={it.id}>Step {it.stepOrder}: {it.resourceTitle}</option>
                      ))}
                    </select>
                  </div>
                  <div className="op-field">
                    <label>Step note</label>
                    <input
                      className="op-input"
                      value={sf.notes}
                      onChange={(e) => setStepForms({ ...stepForms, [path.id]: { ...sf, notes: e.target.value } })}
                    />
                  </div>
                </div>
                <button type="submit" className="op-btn op-btn-outline op-btn-xs">Add Step</button>
              </form>
            </article>
          );
        })}
      </div>
    </WorkspaceLayout>
  );
}
