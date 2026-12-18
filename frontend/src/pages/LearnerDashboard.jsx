import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import WorkspaceLayout from '../components/WorkspaceLayout';
import {
  EmptyActivityIllustration,
  EmptyTasksIllustration,
  HeroJourneySvg,
  ResourceIllustration,
  SunGreetingIcon,
} from '../components/Illustrations';
import { addBookmark, getRecommendations, removeBookmark } from '../api/resourceApi';
import { getMyEnrollments } from '../api/learningPathApi';
import {
  createStudyTask,
  getLearnerDashboardAnalytics,
  getStudySessions,
  recordStudySession,
  updateTaskStatus,
} from '../api/studyPlannerApi';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/apiError';

const RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '14d', label: 'Last 14 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'month', label: 'This month' },
];

const CATEGORY_STYLE = {
  TUTORIAL: { cls: 'op-task-icon-mint', icon: 'bi-play-fill' },
  PRACTICE: { cls: 'op-task-icon-lavender', icon: 'bi-code-slash' },
  PROJECT: { cls: 'op-task-icon-green', icon: 'bi-layers' },
  REVISION: { cls: 'op-task-icon-orange', icon: 'bi-book' },
};

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDuration(minutes) {
  const total = Math.max(0, Math.round(minutes || 0));
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function formatTaskMinutes(minutes) {
  if (!minutes) return '0 min';
  if (minutes >= 60 && minutes % 60 === 0) {
    const h = minutes / 60;
    return `${h} hr`;
  }
  if (minutes > 60) {
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  }
  return `${minutes} min`;
}

function formatResourceFormat(fmt) {
  if (!fmt) return '';
  return fmt
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Computes rounded bar-chart buckets, total duration, and valid period comparison
 * strictly from actual recorded StudySession database records.
 */
function buildActivityChartData(sessions, range) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const minutesByDate = {};
  for (const s of sessions) {
    if (!s.studyDate) continue;
    minutesByDate[s.studyDate] = (minutesByDate[s.studyDate] || 0) + (s.durationMinutes || 0);
  }

  const dayList = [];
  let prevStart;
  let prevEnd;

  if (range === 'month') {
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysElapsed = today.getDate();
    for (let day = 1; day <= daysElapsed; day += 1) {
      const dt = new Date(year, month, day);
      dayList.push(dt);
    }
    const prevMonthLastDay = new Date(year, month, 0);
    const prevEndDay = Math.min(daysElapsed, prevMonthLastDay.getDate());
    prevStart = new Date(year, month - 1, 1);
    prevEnd = new Date(year, month - 1, prevEndDay);
  } else {
    const count = range === '30d' ? 30 : range === '14d' ? 14 : 7;
    for (let i = count - 1; i >= 0; i -= 1) {
      const dt = new Date(today);
      dt.setDate(today.getDate() - i);
      dayList.push(dt);
    }
    prevEnd = new Date(today);
    prevEnd.setDate(today.getDate() - count);
    prevStart = new Date(today);
    prevStart.setDate(today.getDate() - count * 2 + 1);
  }

  let currentTotalMinutes = 0;
  const weekdayShort = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const bars = dayList.map((dt) => {
    const iso = toIsoDate(dt);
    const mins = minutesByDate[iso] || 0;
    currentTotalMinutes += mins;

    let label;
    if (range === '7d') {
      label = weekdayShort[dt.getDay()];
    } else if (range === '14d') {
      label = `${dt.getDate()}`;
    } else {
      label = dt.getDate() === 1 || dt.getDate() % 5 === 0 ? `${dt.getDate()}` : '';
    }

    return {
      iso,
      label,
      fullDate: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      minutes: mins,
    };
  });

  // Calculate previous equivalent period minutes only from actual DB rows
  let prevTotalMinutes = 0;
  const prevStartIso = toIsoDate(prevStart);
  const prevEndIso = toIsoDate(prevEnd);
  for (const [dateStr, mins] of Object.entries(minutesByDate)) {
    if (dateStr >= prevStartIso && dateStr <= prevEndIso) {
      prevTotalMinutes += mins;
    }
  }

  let comparisonText = null;
  let comparisonPositive = true;
  if (prevTotalMinutes > 0 && currentTotalMinutes > 0) {
    const pct = Math.round(((currentTotalMinutes - prevTotalMinutes) / prevTotalMinutes) * 100);
    comparisonPositive = pct >= 0;
    const prefix = pct >= 0 ? '↑' : '↓';
    const periodLabel = range === '7d' ? 'vs last week' : 'vs prior period';
    comparisonText = `${prefix} ${Math.abs(pct)}% ${periodLabel}`;
  } else if (currentTotalMinutes > 0) {
    comparisonText = `${sessions.length} session${sessions.length === 1 ? '' : 's'} logged`;
  }

  // Pick latest active day (or today) as initial highlighted dark-teal bar
  let defaultSelectedIso = bars[bars.length - 1]?.iso || '';
  for (let i = bars.length - 1; i >= 0; i -= 1) {
    if (bars[i].minutes > 0) {
      defaultSelectedIso = bars[i].iso;
      break;
    }
  }

  return { bars, currentTotalMinutes, comparisonText, comparisonPositive, defaultSelectedIso };
}

function ActivityTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="op-chart-tooltip">
      <strong>{item.fullDate}</strong>
      <span>{item.minutes > 0 ? formatDuration(item.minutes) : '0m recorded'}</span>
    </div>
  );
}

export default function LearnerDashboard() {
  const { user } = useAuth();

  const [analytics, setAnalytics] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const [activityRange, setActivityRange] = useState('7d');
  const [selectedDayIso, setSelectedDayIso] = useState('');

  // Inline modals for + Log study session and + Add task
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [sessionForm, setSessionForm] = useState({
    category: 'TUTORIAL',
    studyDate: toIsoDate(new Date()),
    durationMinutes: 30,
    notes: '',
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    category: 'TUTORIAL',
    plannedMinutes: 30,
    scheduledDate: toIsoDate(new Date()),
  });

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const [analyticsData, sessionList, enrollmentData, recData] = await Promise.all([
        getLearnerDashboardAnalytics(),
        getStudySessions(),
        getMyEnrollments(),
        getRecommendations(),
      ]);
      setAnalytics(analyticsData);
      setSessions(sessionList || []);
      setEnrollments(enrollmentData || []);
      setRecommendations(recData || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load your learning dashboard.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const activity = useMemo(
    () => buildActivityChartData(sessions, activityRange),
    [sessions, activityRange]
  );

  useEffect(() => {
    setSelectedDayIso(activity.defaultSelectedIso);
  }, [activity.defaultSelectedIso]);

  async function handleToggleTask(task) {
    const nextStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await updateTaskStatus(task.id, nextStatus);
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update task status.'));
    }
  }

  async function handleToggleBookmark(res) {
    try {
      if (res.bookmarked) {
        await removeBookmark(res.id);
      } else {
        await addBookmark(res.id);
      }
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update bookmark.'));
    }
  }

  async function handleCreateSession(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await recordStudySession({
        category: sessionForm.category,
        studyDate: sessionForm.studyDate,
        durationMinutes: Number(sessionForm.durationMinutes),
        notes: sessionForm.notes.trim() || null,
      });
      setSessionModalOpen(false);
      setSessionForm((prev) => ({ ...prev, notes: '' }));
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not record study session.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateTask(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createStudyTask({
        title: taskForm.title.trim(),
        category: taskForm.category,
        plannedMinutes: Number(taskForm.plannedMinutes),
        scheduledDate: taskForm.scheduledDate,
        recurrenceType: 'NONE',
        reminderEnabled: false,
      });
      setTaskModalOpen(false);
      setTaskForm((prev) => ({ ...prev, title: '' }));
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not create study task.'));
    } finally {
      setSaving(false);
    }
  }

  const rawFirst = user?.name?.trim().split(/\s+/)[0] || 'Learner';
  const firstName = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1);

  const primaryEnrollment = enrollments[0] || null;
  const activeGoal = analytics?.activeGoal || null;

  // Respect prerequisite restrictions when recommending the next lesson to resume
  const items = primaryEnrollment?.items || [];
  const completedIds = new Set(items.filter((i) => i.completed).map((i) => i.pathItemId));
  const nextAvailableStep =
    items.find((i) => !i.completed && (!i.prerequisiteItemId || completedIds.has(i.prerequisiteItemId)))
    || items.find((i) => !i.completed)
    || items[0]
    || null;

  const resumeHref = nextAvailableStep
    ? `/learner/resources/${nextAvailableStep.resourceId}`
    : primaryEnrollment
      ? '/learner/progress'
      : '/learner/tasks';

  const todayTasks = analytics?.todayTasks || [];
  const visibleTasks = todayTasks.slice(0, 3);
  const completedTodayCount = todayTasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <WorkspaceLayout hideHeader>
      <div className="op-ref-dashboard">
        {/* A. Personalised Greeting */}
        <header className="op-ref-greeting-row">
          <div className="op-ref-greeting-title">
            <h1>Welcome back, {firstName}</h1>
            <SunGreetingIcon />
          </div>

          <button
            type="button"
            className="op-btn op-btn-outline op-btn-log"
            onClick={() => setSessionModalOpen(true)}
          >
            + Log study session
          </button>
        </header>

        {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

        {/* B. Continue Learning Illustrated Banner */}
        <section className="op-hero-banner" aria-label="Learning journey banner">
          <div className="op-hero-banner-left">
            {primaryEnrollment ? (
              <>
                <span className="op-hero-banner-kicker">Continue learning</span>
                <h2>{primaryEnrollment.learningPathTitle}</h2>
                <p className="op-hero-banner-next">
                  {nextAvailableStep
                    ? `Up next: ${nextAvailableStep.resourceTitle}`
                    : `Topic: ${primaryEnrollment.topic}`}
                </p>

                <div className="op-hero-banner-progress">
                  <div
                    className="op-hero-progress-track"
                    role="progressbar"
                    aria-valuenow={primaryEnrollment.progressPercentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progress ${primaryEnrollment.progressPercentage}%`}
                  >
                    <div
                      className="op-hero-progress-fill"
                      style={{ width: `${Math.min(100, primaryEnrollment.progressPercentage || 0)}%` }}
                    />
                  </div>
                  <span className="op-hero-progress-pct">{primaryEnrollment.progressPercentage}%</span>
                </div>

                <div className="op-hero-banner-cta">
                  <Link to={resumeHref} className="op-btn op-btn-primary">
                    Resume lesson →
                  </Link>
                </div>
              </>
            ) : activeGoal ? (
              <>
                <span className="op-hero-banner-kicker">Continue learning</span>
                <h2>{activeGoal.goalTitle}</h2>
                <p className="op-hero-banner-next">
                  Up next: {activeGoal.subject} · {activeGoal.dailyMinutes} min/day goal
                </p>
                <div className="op-hero-banner-cta">
                  <Link to="/learner/tasks" className="op-btn op-btn-primary">
                    Resume plan →
                  </Link>
                </div>
              </>
            ) : (
              <>
                <span className="op-hero-banner-kicker">Your learning journey</span>
                <h2>Start your learning journey</h2>
                <p className="op-hero-banner-next">
                  Explore curated courses in your preferred language and follow a structured learning path.
                </p>
                <div className="op-hero-banner-cta">
                  <Link to="/learner/explore" className="op-btn op-btn-primary">
                    Explore Resources
                  </Link>
                  <Link to="/learner/paths" className="op-btn op-btn-outline op-btn-banner-alt">
                    Start Learning Path
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="op-hero-banner-art" aria-hidden="true">
            {!bannerImgFailed ? (
              <img
                src="/assets/hero-journey.jpg"
                alt=""
                loading="eager"
                className="op-hero-banner-img"
                onError={() => setBannerImgFailed(true)}
              />
            ) : (
              <HeroJourneySvg />
            )}
          </div>
        </section>

        {/* C. Side-by-Side Today's Tasks & Study Activity */}
        <section className="op-grid-2 op-dash-middle" aria-label="Today's tasks and study activity">
          {/* LEFT CARD: Today's Tasks */}
          <div className="op-card op-equal-card">
            <div className="op-card-head-row">
              <h2>Today&apos;s Tasks</h2>
              <button
                type="button"
                className="op-text-action-btn"
                onClick={() => setTaskModalOpen(true)}
              >
                + Add task
              </button>
            </div>

            {loading ? (
              <p className="op-muted">Loading today&apos;s tasks...</p>
            ) : todayTasks.length === 0 ? (
              <div className="op-friendly-empty">
                <EmptyTasksIllustration />
                <div className="op-friendly-empty-copy">
                  <strong>No tasks scheduled for today</strong>
                  <p className="op-muted">Break your study goal into small daily actions.</p>
                </div>
                <button
                  type="button"
                  className="op-btn op-btn-outline op-btn-sm"
                  onClick={() => setTaskModalOpen(true)}
                >
                  + Add Your First Task
                </button>
              </div>
            ) : (
              <>
                <ul className="op-ref-task-list">
                  {visibleTasks.map((task) => {
                    const cat = CATEGORY_STYLE[task.category] || CATEGORY_STYLE.TUTORIAL;
                    const done = task.status === 'COMPLETED';
                    return (
                      <li key={task.id} className="op-ref-task-row">
                        <label className="op-ref-task-label">
                          <input
                            type="checkbox"
                            className="op-ref-checkbox"
                            checked={done}
                            onChange={() => handleToggleTask(task)}
                          />
                          <span className={`op-task-icon ${cat.cls}`} aria-hidden="true">
                            <i className={`bi ${cat.icon}`}></i>
                          </span>
                          <span className={`op-ref-task-title ${done ? 'op-strike' : ''}`}>
                            {task.title}
                          </span>
                        </label>
                        <span className="op-ref-task-dur">{formatTaskMinutes(task.plannedMinutes)}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="op-card-foot-row">
                  <span className="op-muted-small">
                    {completedTodayCount} of {todayTasks.length} completed
                  </span>
                  <Link to="/learner/tasks" className="op-link-clean">
                    View all →
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* RIGHT CARD: Study Activity */}
          <div className="op-card op-equal-card">
            <div className="op-card-head-row">
              <h2>Study Activity</h2>
              <label htmlFor="op-activity-range" className="visually-hidden">Study activity time period</label>
              <select
                id="op-activity-range"
                className="op-range-select"
                value={activityRange}
                onChange={(e) => setActivityRange(e.target.value)}
              >
                {RANGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <p className="op-muted">Loading study activity...</p>
            ) : sessions.length === 0 ? (
              <div className="op-friendly-empty">
                <EmptyActivityIllustration />
                <div className="op-friendly-empty-copy">
                  <strong>No study sessions logged yet</strong>
                  <p className="op-muted">Record a study session to see your daily consistency and hours.</p>
                </div>
                <button
                  type="button"
                  className="op-btn op-btn-outline op-btn-sm"
                  onClick={() => setSessionModalOpen(true)}
                >
                  + Log Your First Session
                </button>
              </div>
            ) : (
              <>
                <div className="op-activity-metric-block">
                  <strong className="op-activity-total">
                    {formatDuration(activity.currentTotalMinutes)}
                  </strong>
                  {activity.comparisonText && (
                    <span className={`op-activity-delta ${activity.comparisonPositive ? 'op-delta-up' : 'op-delta-down'}`}>
                      {activity.comparisonText}
                    </span>
                  )}
                </div>

                <div className="op-activity-chart-wrap">
                  <ResponsiveContainer width="100%" height={190}>
                    <BarChart
                      data={activity.bars}
                      margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
                      barCategoryGap={activityRange === '30d' || activityRange === 'month' ? '22%' : '26%'}
                    >
                      <CartesianGrid vertical={false} stroke="#EFEFEA" strokeDasharray="3 3" />
                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                        tick={{ fill: '#626966', fontSize: 12, fontWeight: 500 }}
                      />
                      <YAxis hide />
                      <Tooltip content={<ActivityTooltip />} cursor={{ fill: 'rgba(14, 79, 74, 0.05)' }} />
                      <Bar
                        dataKey="minutes"
                        radius={[8, 8, 8, 8]}
                        onClick={(barData) => {
                          if (barData?.iso) setSelectedDayIso(barData.iso);
                        }}
                      >
                        {activity.bars.map((entry) => (
                          <Cell
                            key={entry.iso}
                            cursor="pointer"
                            fill={entry.iso === selectedDayIso && entry.minutes > 0 ? '#00695C' : '#A8DAC5'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </div>
        </section>

        {/* D. Recommended for You */}
        <section className="op-dash-section" aria-label="Recommended for you">
          <div className="op-section-bar">
            <h2>Recommended for You</h2>
            <Link to="/learner/explore" className="op-link-clean">View all →</Link>
          </div>

          {recommendations.length === 0 ? (
            <div className="op-card">
              <p className="op-muted">Visit Explore Resources to browse approved courses and guides.</p>
            </div>
          ) : (
            <div className="op-grid-3">
              {recommendations.slice(0, 3).map((rec) => {
                const res = rec.resource;
                return (
                  <article key={res.id} className="op-card op-reco-tile">
                    <ResourceIllustration title={res.title} topic={res.topic} format={res.format} />

                    <div className="op-reco-tile-body">
                      <h3>
                        <Link to={`/learner/resources/${res.id}`}>{res.title}</Link>
                      </h3>
                      <p className="op-reco-tile-meta">
                        {formatResourceFormat(res.format)} · {formatTaskMinutes(res.estimatedDurationMinutes)}
                      </p>
                    </div>

                    <button
                      type="button"
                      className={`op-res-bookmark-btn ${res.bookmarked ? 'op-res-bookmark-saved' : ''}`}
                      aria-pressed={res.bookmarked}
                      aria-label={res.bookmarked ? `Remove bookmark for ${res.title}` : `Bookmark ${res.title}`}
                      onClick={() => handleToggleBookmark(res)}
                    >
                      <i className={`bi ${res.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} aria-hidden="true"></i>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Study Session Modal */}
        {sessionModalOpen && (
          <div className="op-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="session-modal-title">
            <div className="op-modal-card">
              <div className="op-card-head-row">
                <h2 id="session-modal-title">Log Study Session</h2>
                <button type="button" className="op-topbar-icon-btn" aria-label="Close" onClick={() => setSessionModalOpen(false)}>
                  <i className="bi bi-x-lg" aria-hidden="true"></i>
                </button>
              </div>
              <form className="op-stack" onSubmit={handleCreateSession}>
                <div className="op-field">
                  <label htmlFor="dash-sess-cat">Category</label>
                  <select
                    id="dash-sess-cat"
                    className="op-input op-select"
                    value={sessionForm.category}
                    onChange={(e) => setSessionForm({ ...sessionForm, category: e.target.value })}
                  >
                    <option value="TUTORIAL">Tutorial</option>
                    <option value="PRACTICE">Practice</option>
                    <option value="PROJECT">Project</option>
                    <option value="REVISION">Revision</option>
                  </select>
                </div>
                <div className="op-grid-2">
                  <div className="op-field">
                    <label htmlFor="dash-sess-date">Study date</label>
                    <input
                      id="dash-sess-date"
                      type="date"
                      className="op-input"
                      value={sessionForm.studyDate}
                      onChange={(e) => setSessionForm({ ...sessionForm, studyDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="op-field">
                    <label htmlFor="dash-sess-dur">Minutes studied</label>
                    <input
                      id="dash-sess-dur"
                      type="number"
                      min="1"
                      max="720"
                      className="op-input"
                      value={sessionForm.durationMinutes}
                      onChange={(e) => setSessionForm({ ...sessionForm, durationMinutes: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="op-field">
                  <label htmlFor="dash-sess-notes">Notes (optional)</label>
                  <input
                    id="dash-sess-notes"
                    className="op-input"
                    placeholder="What did you cover?"
                    value={sessionForm.notes}
                    onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })}
                  />
                </div>
                <div className="op-btn-row">
                  <button type="submit" className="op-btn op-btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save study session'}
                  </button>
                  <button type="button" className="op-btn op-btn-outline" onClick={() => setSessionModalOpen(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Quick Add Task Modal */}
        {taskModalOpen && (
          <div className="op-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
            <div className="op-modal-card">
              <div className="op-card-head-row">
                <h2 id="task-modal-title">Add Study Task</h2>
                <button type="button" className="op-topbar-icon-btn" aria-label="Close" onClick={() => setTaskModalOpen(false)}>
                  <i className="bi bi-x-lg" aria-hidden="true"></i>
                </button>
              </div>
              <form className="op-stack" onSubmit={handleCreateTask}>
                <div className="op-field">
                  <label htmlFor="dash-task-title">Task title</label>
                  <input
                    id="dash-task-title"
                    className="op-input"
                    placeholder="e.g. Watch Java Arrays tutorial"
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="op-grid-2">
                  <div className="op-field">
                    <label htmlFor="dash-task-cat">Category</label>
                    <select
                      id="dash-task-cat"
                      className="op-input op-select"
                      value={taskForm.category}
                      onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                    >
                      <option value="TUTORIAL">Tutorial</option>
                      <option value="PRACTICE">Practice</option>
                      <option value="PROJECT">Project</option>
                      <option value="REVISION">Revision</option>
                    </select>
                  </div>
                  <div className="op-field">
                    <label htmlFor="dash-task-dur">Duration (min)</label>
                    <input
                      id="dash-task-dur"
                      type="number"
                      min="5"
                      max="480"
                      className="op-input"
                      value={taskForm.plannedMinutes}
                      onChange={(e) => setTaskForm({ ...taskForm, plannedMinutes: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="op-field">
                  <label htmlFor="dash-task-date">Scheduled date</label>
                  <input
                    id="dash-task-date"
                    type="date"
                    className="op-input"
                    value={taskForm.scheduledDate}
                    onChange={(e) => setTaskForm({ ...taskForm, scheduledDate: e.target.value })}
                    required
                  />
                </div>
                <div className="op-btn-row">
                  <button type="submit" className="op-btn op-btn-primary" disabled={saving}>
                    {saving ? 'Adding...' : 'Create task'}
                  </button>
                  <Link to="/learner/tasks" className="op-btn op-btn-outline">
                    Open full Task Manager
                  </Link>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}
