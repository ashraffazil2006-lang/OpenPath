import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { listPublishedPaths } from '../../api/learningPathApi';
import {
  createStudyGoal,
  deleteStudyGoal,
  getStudyGoals,
  updateStudyGoal,
} from '../../api/studyPlannerApi';
import { getApiErrorMessage } from '../../utils/apiError';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function todayIso(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_GOAL_FORM = () => ({
  subject: 'Java',
  goalTitle: 'Learn Java in 30 days',
  learningPathId: '',
  startDate: todayIso(0),
  endDate: todayIso(29),
  targetDate: todayIso(29),
  dailyMinutes: 180,
  tutorialMinutes: 60,
  practiceMinutes: 60,
  projectMinutes: 60,
  revisionMinutes: 0,
  generateTasks: true,
});

export default function StudyGoalsPage() {
  const [goals, setGoals] = useState([]);
  const [paths, setPaths] = useState([]);
  const [selectedDays, setSelectedDays] = useState([...DAYS]);
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [form, setForm] = useState(DEFAULT_GOAL_FORM);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      const [gData, pData] = await Promise.all([getStudyGoals(), listPublishedPaths()]);
      setGoals(gData);
      setPaths(pData);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load study goals.'));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function toggleDay(day) {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function startEditingGoal(goal) {
    setEditingGoalId(goal.id);
    setForm({
      subject: goal.subject,
      goalTitle: goal.goalTitle,
      learningPathId: goal.learningPathId ? String(goal.learningPathId) : '',
      startDate: goal.startDate,
      endDate: goal.endDate,
      targetDate: goal.targetDate,
      dailyMinutes: goal.dailyMinutes,
      tutorialMinutes: goal.tutorialMinutes,
      practiceMinutes: goal.practiceMinutes,
      projectMinutes: goal.projectMinutes,
      revisionMinutes: goal.revisionMinutes,
      generateTasks: false,
    });
    setSelectedDays(goal.preferredDays ? goal.preferredDays.split(',').filter(Boolean) : [...DAYS]);
    setError('');
    setSuccess('');
  }

  function resetGoalForm() {
    setEditingGoalId(null);
    setForm(DEFAULT_GOAL_FORM());
    setSelectedDays([...DAYS]);
  }

  async function handleDeleteGoal(goalId) {
    setError('');
    setSuccess('');
    try {
      await deleteStudyGoal(goalId);
      if (editingGoalId === goalId) {
        resetGoalForm();
      }
      setSuccess('Study goal deleted.');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete study goal.'));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (selectedDays.length === 0) {
      setError('Select at least one preferred study day.');
      return;
    }
    setSubmitting(true);
    const payload = {
      ...form,
      learningPathId: form.learningPathId ? Number(form.learningPathId) : null,
      dailyMinutes: Number(form.dailyMinutes),
      tutorialMinutes: Number(form.tutorialMinutes),
      practiceMinutes: Number(form.practiceMinutes),
      projectMinutes: Number(form.projectMinutes),
      revisionMinutes: Number(form.revisionMinutes),
      preferredDays: selectedDays.join(','),
    };
    try {
      if (editingGoalId) {
        await updateStudyGoal(editingGoalId, payload);
        setSuccess('Study goal updated.');
        resetGoalForm();
      } else {
        await createStudyGoal(payload);
        setSuccess('Study goal saved and daily scheduled tasks generated in your Task Manager!');
      }
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, editingGoalId ? 'Could not update study goal.' : 'Could not create study goal.'));
    } finally {
      setSubmitting(false);
    }
  }

  const allocated = Number(form.tutorialMinutes) + Number(form.practiceMinutes)
    + Number(form.projectMinutes) + Number(form.revisionMinutes);

  return (
    <WorkspaceLayout
      eyebrow="Personalized Study Planner"
      title="Study Goals & Daily Allocation"
      subtitle="Learning paths define what to learn; study goals define when and how long you study each day."
      actions={<Link to="/learner/tasks" className="op-btn op-btn-outline op-btn-sm">Open Task Manager</Link>}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {success && <div className="op-alert op-alert-success" role="status">{success}</div>}

      <div className="op-two-col">
        <form className="op-panel" onSubmit={handleSubmit}>
          <h2>{editingGoalId ? 'Edit Study Goal' : 'Create New Study Goal'}</h2>

          <div className="op-field">
            <label htmlFor="goal-subject">Learning subject</label>
            <input
              id="goal-subject"
              className="op-input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
            />
          </div>

          <div className="op-field">
            <label htmlFor="goal-title">Goal title</label>
            <input
              id="goal-title"
              className="op-input"
              value={form.goalTitle}
              onChange={(e) => setForm({ ...form, goalTitle: e.target.value })}
              required
            />
          </div>

          <div className="op-field">
            <label htmlFor="goal-path">Link to a Learning Path (optional)</label>
            <select
              id="goal-path"
              className="op-input op-select"
              value={form.learningPathId}
              onChange={(e) => setForm({ ...form, learningPathId: e.target.value })}
            >
              <option value="">No linked path</option>
              {paths.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>

          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="goal-start">Start date</label>
              <input id="goal-start" type="date" className="op-input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="goal-end">End date</label>
              <input id="goal-end" type="date" className="op-input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="goal-target">Target completion date</label>
              <input id="goal-target" type="date" className="op-input" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="goal-daily">Daily available minutes</label>
              <input id="goal-daily" type="number" min="15" max="960" className="op-input" value={form.dailyMinutes} onChange={(e) => setForm({ ...form, dailyMinutes: e.target.value })} required />
            </div>
          </div>

          <p className="op-muted-sm">Daily breakdown ({allocated} / {form.dailyMinutes} min allocated):</p>
          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="g-tut">Tutorial (min)</label>
              <input id="g-tut" type="number" min="0" className="op-input" value={form.tutorialMinutes} onChange={(e) => setForm({ ...form, tutorialMinutes: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="g-prac">Practice (min)</label>
              <input id="g-prac" type="number" min="0" className="op-input" value={form.practiceMinutes} onChange={(e) => setForm({ ...form, practiceMinutes: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="g-proj">Project (min)</label>
              <input id="g-proj" type="number" min="0" className="op-input" value={form.projectMinutes} onChange={(e) => setForm({ ...form, projectMinutes: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="g-rev">Revision (min)</label>
              <input id="g-rev" type="number" min="0" className="op-input" value={form.revisionMinutes} onChange={(e) => setForm({ ...form, revisionMinutes: e.target.value })} />
            </div>
          </div>

          <div className="op-field">
            <label>Preferred study days</label>
            <div className="op-day-pills">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  className={`op-chip-btn ${selectedDays.includes(day) ? 'op-chip-active' : ''}`}
                  onClick={() => toggleDay(day)}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {!editingGoalId && (
            <label className="op-check-label">
              <input type="checkbox" checked={form.generateTasks} onChange={(e) => setForm({ ...form, generateTasks: e.target.checked })} />
              <span>Automatically generate editable daily tasks for this goal</span>
            </label>
          )}

          <div className="op-btn-row">
            <button type="submit" className="op-btn op-btn-primary op-btn-sm" disabled={submitting}>
              {submitting ? 'Saving goal...' : editingGoalId ? 'Update Study Goal' : 'Save Study Goal'}
            </button>
            {editingGoalId && (
              <button type="button" className="op-btn op-btn-ghost op-btn-sm" onClick={resetGoalForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <section className="op-panel">
          <h2>My Saved Goals ({goals.length})</h2>
          {goals.length === 0 ? (
            <p className="op-muted-sm">No study goals yet. Create your first goal on the left.</p>
          ) : (
            <div className="op-stack">
              {goals.map((g) => (
                <article key={g.id} className="op-subcard">
                  <div className="op-panel-head">
                    <strong>{g.goalTitle}</strong>
                    <span className={`op-badge ${g.active ? 'op-badge-success' : 'op-badge-neutral'}`}>
                      {g.active ? 'Active' : 'Archived'}
                    </span>
                  </div>
                  <p className="op-muted-sm">
                    {g.subject} · {g.startDate} to {g.endDate} · {g.dailyMinutes} min/day
                  </p>
                  <p className="op-muted-sm">
                    Split: {g.tutorialMinutes}m tutorial, {g.practiceMinutes}m practice, {g.projectMinutes}m project, {g.revisionMinutes}m revision
                  </p>
                  <p className="op-muted-sm">Days: {g.preferredDays}</p>
                  <div className="op-btn-row">
                    <button type="button" className="op-btn op-btn-outline op-btn-xs" onClick={() => startEditingGoal(g)}>
                      Edit Goal
                    </button>
                    <button type="button" className="op-btn op-btn-ghost op-btn-xs" onClick={() => handleDeleteGoal(g.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}
