import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { searchApprovedResources } from '../../api/resourceApi';
import {
  createStudyTask,
  deleteStudyTask,
  getStudyGoals,
  getStudySessions,
  getStudyTasks,
  recordStudySession,
  rescheduleTask,
  updateStudyTask,
  updateTaskStatus,
} from '../../api/studyPlannerApi';
import { getApiErrorMessage } from '../../utils/apiError';

const CATEGORIES = ['TUTORIAL', 'PRACTICE', 'PROJECT', 'REVISION'];
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function todayIso(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export default function TaskManagerPage() {
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [resources, setResources] = useState([]);
  const [viewMode, setViewMode] = useState('TODAY'); // TODAY, WEEK, ALL
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    title: '',
    notes: '',
    category: 'TUTORIAL',
    plannedMinutes: 45,
    scheduledDate: todayIso(0),
    recurrenceType: 'NONE',
    recurrenceStartDate: todayIso(0),
    recurrenceEndDate: todayIso(6),
    recurrenceDays: 'MON,WED,FRI',
    studyGoalId: '',
    resourceId: '',
    reminderEnabled: true,
    reminderTime: '19:00',
  });

  const [sessionForm, setSessionForm] = useState({
    studyTaskId: '',
    resourceId: '',
    category: 'PRACTICE',
    studyDate: todayIso(0),
    durationMinutes: 30,
    notes: '',
  });

  async function loadAll() {
    setError('');
    try {
      const params = {};
      if (viewMode === 'TODAY') {
        params.startDate = todayIso(0);
        params.endDate = todayIso(0);
      } else if (viewMode === 'WEEK') {
        params.startDate = todayIso(0);
        params.endDate = todayIso(6);
      }
      const [taskList, sessionList, goalList, resPage] = await Promise.all([
        getStudyTasks(params),
        getStudySessions(),
        getStudyGoals(),
        searchApprovedResources({ page: 0, size: 25 }),
      ]);
      setTasks(taskList);
      setSessions(sessionList);
      setGoals(goalList);
      setResources(resPage.content || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load study tasks.'));
    }
  }

  useEffect(() => {
    loadAll();
  }, [viewMode]);

  async function handleSaveTask(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    const payload = {
      ...form,
      plannedMinutes: Number(form.plannedMinutes),
      studyGoalId: form.studyGoalId ? Number(form.studyGoalId) : null,
      resourceId: form.resourceId ? Number(form.resourceId) : null,
    };
    try {
      if (editingId) {
        await updateStudyTask(editingId, payload);
        setMessage('Study task updated.');
        setEditingId(null);
      } else {
        const created = await createStudyTask(payload);
        setMessage(`Created ${created.length} task(s).`);
      }
      setForm({
        ...form,
        title: '',
        notes: '',
      });
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save study task.'));
    }
  }

  async function handleStatusChange(task, status) {
    try {
      await updateTaskStatus(task.id, status);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update status.'));
    }
  }

  async function handleReschedule(task) {
    const newDate = window.prompt('Enter new date (YYYY-MM-DD):', todayIso(1));
    if (!newDate) return;
    try {
      await rescheduleTask(task.id, newDate.trim());
      setMessage('Task rescheduled to ' + newDate.trim());
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not reschedule task.'));
    }
  }

  async function handleDelete(taskId) {
    try {
      await deleteStudyTask(taskId);
      setMessage('Task deleted.');
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete task.'));
    }
  }

  async function handleRecordSession(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await recordStudySession({
        ...sessionForm,
        studyTaskId: sessionForm.studyTaskId ? Number(sessionForm.studyTaskId) : null,
        resourceId: sessionForm.resourceId ? Number(sessionForm.resourceId) : null,
        durationMinutes: Number(sessionForm.durationMinutes),
      });
      setMessage('Actual study session recorded!');
      setSessionForm({ ...sessionForm, notes: '' });
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not record study session.'));
    }
  }

  return (
    <WorkspaceLayout
      eyebrow="Daily & Weekly Schedule"
      title="Study Task Manager & Time Logger"
      subtitle="Create one-time or recurring tasks (bounded by end dates), reschedule incomplete tasks, and log actual study minutes separately."
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {message && <div className="op-alert op-alert-success" role="status">{message}</div>}

      <div className="op-two-col">
        {/* Create / Edit Task */}
        <form className="op-panel" onSubmit={handleSaveTask}>
          <h2>{editingId ? 'Edit Study Task' : 'Create Study Task'}</h2>

          <div className="op-field">
            <label htmlFor="task-title">Task title</label>
            <input id="task-title" className="op-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>

          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="task-cat">Category</label>
              <select id="task-cat" className="op-input op-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="op-field">
              <label htmlFor="task-mins">Planned minutes</label>
              <input id="task-mins" type="number" min="5" max="600" className="op-input" value={form.plannedMinutes} onChange={(e) => setForm({ ...form, plannedMinutes: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="task-date">Scheduled date</label>
              <input id="task-date" type="date" className="op-input" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="task-rec">Recurrence</label>
              <select id="task-rec" className="op-input op-select" disabled={Boolean(editingId)} value={form.recurrenceType} onChange={(e) => setForm({ ...form, recurrenceType: e.target.value })}>
                <option value="NONE">One-time task</option>
                <option value="DAILY">Daily recurring</option>
                <option value="CUSTOM_DAYS">Custom days</option>
              </select>
            </div>
          </div>

          {!editingId && form.recurrenceType !== 'NONE' && (
            <div className="op-filter-grid">
              <div className="op-field">
                <label htmlFor="rec-start">Recurrence start</label>
                <input id="rec-start" type="date" className="op-input" value={form.recurrenceStartDate} onChange={(e) => setForm({ ...form, recurrenceStartDate: e.target.value })} required />
              </div>
              <div className="op-field">
                <label htmlFor="rec-end">Recurrence end (required)</label>
                <input id="rec-end" type="date" className="op-input" value={form.recurrenceEndDate} onChange={(e) => setForm({ ...form, recurrenceEndDate: e.target.value })} required />
              </div>
              {form.recurrenceType === 'CUSTOM_DAYS' && (
                <div className="op-field">
                  <label htmlFor="rec-days">Days (e.g. MON,WED,FRI)</label>
                  <input id="rec-days" className="op-input" value={form.recurrenceDays} onChange={(e) => setForm({ ...form, recurrenceDays: e.target.value })} placeholder={DAYS.join(',')} />
                </div>
              )}
            </div>
          )}

          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="task-goal">Study goal (optional)</label>
              <select id="task-goal" className="op-input op-select" value={form.studyGoalId} onChange={(e) => setForm({ ...form, studyGoalId: e.target.value })}>
                <option value="">None</option>
                {goals.map((g) => <option key={g.id} value={g.id}>{g.goalTitle}</option>)}
              </select>
            </div>
            <div className="op-field">
              <label htmlFor="task-res">Link approved resource (optional)</label>
              <select id="task-res" className="op-input op-select" value={form.resourceId} onChange={(e) => setForm({ ...form, resourceId: e.target.value })}>
                <option value="">None</option>
                {resources.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
            </div>
          </div>

          <div className="op-field">
            <label htmlFor="task-notes">Notes</label>
            <input id="task-notes" className="op-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Key chapters or exercises..." />
          </div>

          <div className="op-btn-row">
            <label className="op-check-label">
              <input type="checkbox" checked={form.reminderEnabled} onChange={(e) => setForm({ ...form, reminderEnabled: e.target.checked })} />
              <span>Reminder at</span>
            </label>
            <input type="time" className="op-input op-time-input" value={form.reminderTime} onChange={(e) => setForm({ ...form, reminderTime: e.target.value })} />
          </div>

          <div className="op-btn-row">
            <button type="submit" className="op-btn op-btn-primary op-btn-sm">
              {editingId ? 'Save Changes' : 'Add Task'}
            </button>
            {editingId && (
              <button type="button" className="op-btn op-btn-outline op-btn-sm" onClick={() => setEditingId(null)}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {/* Record Actual Study Session */}
        <form className="op-panel" onSubmit={handleRecordSession}>
          <h2>Log Actual Study Time</h2>
          <p className="op-muted-sm">Actual study minutes are saved in <code>study_sessions</code> and compared against planned minutes on your dashboard.</p>

          <div className="op-field">
            <label htmlFor="sess-task">Related task (optional)</label>
            <select id="sess-task" className="op-input op-select" value={sessionForm.studyTaskId} onChange={(e) => setSessionForm({ ...sessionForm, studyTaskId: e.target.value })}>
              <option value="">General study session</option>
              {tasks.map((t) => <option key={t.id} value={t.id}>{t.title} ({t.scheduledDate})</option>)}
            </select>
          </div>

          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="sess-cat">Category</label>
              <select id="sess-cat" className="op-input op-select" value={sessionForm.category} onChange={(e) => setSessionForm({ ...sessionForm, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="op-field">
              <label htmlFor="sess-date">Date</label>
              <input id="sess-date" type="date" className="op-input" value={sessionForm.studyDate} onChange={(e) => setSessionForm({ ...sessionForm, studyDate: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="sess-mins">Actual minutes</label>
              <input id="sess-mins" type="number" min="1" max="720" className="op-input" value={sessionForm.durationMinutes} onChange={(e) => setSessionForm({ ...sessionForm, durationMinutes: e.target.value })} required />
            </div>
          </div>

          <div className="op-field">
            <label htmlFor="sess-notes">Session reflection / notes</label>
            <input id="sess-notes" className="op-input" value={sessionForm.notes} onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })} placeholder="What did you accomplish?" />
          </div>

          <button type="submit" className="op-btn op-btn-primary op-btn-sm">Record Study Session</button>

          {sessions.length > 0 && (
            <div className="op-recent-sessions">
              <h3 className="op-subhead">Recent Sessions</h3>
              <ul className="op-simple-list">
                {sessions.slice(0, 4).map((s) => (
                  <li key={s.id}>
                    <strong>{s.durationMinutes} min</strong> ({s.category}) on {s.studyDate}
                    {s.notes && ` — ${s.notes}`}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </div>

      {/* Task Schedule List */}
      <section className="op-panel">
        <div className="op-panel-head">
          <h2>Scheduled Tasks ({tasks.length})</h2>
          <div className="op-btn-row">
            {['TODAY', 'WEEK', 'ALL'].map((m) => (
              <button
                key={m}
                type="button"
                className={`op-btn op-btn-xs ${viewMode === m ? 'op-btn-primary' : 'op-btn-outline'}`}
                onClick={() => setViewMode(m)}
              >
                {m === 'TODAY' ? 'Daily (Today)' : m === 'WEEK' ? 'Weekly (7 Days)' : 'All Tasks'}
              </button>
            ))}
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="op-empty-box"><span>No tasks in this view. Add a task above or create a study goal.</span></div>
        ) : (
          <ul className="op-task-check-list">
            {tasks.map((t) => (
              <li key={t.id} className="op-task-row">
                <label className="op-check-label">
                  <input
                    type="checkbox"
                    checked={t.status === 'COMPLETED'}
                    onChange={() => handleStatusChange(t, t.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED')}
                  />
                  <div>
                    <strong className={t.status === 'COMPLETED' ? 'op-strike' : ''}>{t.title}</strong>
                    <p className="op-muted-sm">
                      {t.scheduledDate} · {t.category} · Planned {t.plannedMinutes}m · Actual {t.actualMinutes}m
                      {t.resourceTitle && ` · Resource: ${t.resourceTitle}`}
                    </p>
                  </div>
                </label>

                <div className="op-btn-row">
                  <span className={`op-badge op-status-${t.status.toLowerCase()}`}>{t.status}</span>
                  <button
                    type="button"
                    className="op-btn op-btn-outline op-btn-xs"
                    onClick={() => {
                      setEditingId(t.id);
                      setForm({
                        ...form,
                        title: t.title,
                        notes: t.notes || '',
                        category: t.category,
                        plannedMinutes: t.plannedMinutes,
                        scheduledDate: t.scheduledDate,
                        studyGoalId: t.studyGoalId || '',
                        resourceId: t.resourceId || '',
                        reminderEnabled: t.reminderEnabled,
                        reminderTime: t.reminderTime || '19:00',
                      });
                    }}
                  >
                    Edit
                  </button>
                  {t.status !== 'COMPLETED' && (
                    <button type="button" className="op-btn op-btn-outline op-btn-xs" onClick={() => handleReschedule(t)}>
                      Reschedule
                    </button>
                  )}
                  <button type="button" className="op-btn op-btn-ghost op-btn-xs" onClick={() => handleDelete(t.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </WorkspaceLayout>
  );
}
