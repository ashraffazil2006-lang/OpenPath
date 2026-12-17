import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { getMyBookmarks, getRecommendations } from '../api/resourceApi';
import { getMyEnrollments } from '../api/learningPathApi';
import { getLearnerDashboardAnalytics, updateTaskStatus } from '../api/studyPlannerApi';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/apiError';

const PIE_COLORS = ['#0E4F4A', '#247B73', '#5AA39B', '#9FD3CA'];

export default function LearnerDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const [analyticsData, enrollmentData, recData, bookmarkData] = await Promise.all([
        getLearnerDashboardAnalytics(),
        getMyEnrollments(),
        getRecommendations(),
        getMyBookmarks(),
      ]);
      setAnalytics(analyticsData);
      setEnrollments(enrollmentData);
      setRecommendations(recData);
      setBookmarks(bookmarkData);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load dashboard analytics.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleToggleTask(task) {
    const nextStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await updateTaskStatus(task.id, nextStatus);
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update task status.'));
    }
  }

  const firstName = user?.name?.split(' ')[0] || 'Learner';
  const pathChartData = enrollments.map((e) => ({
    name: e.learningPathTitle.length > 18 ? `${e.learningPathTitle.slice(0, 18)}...` : e.learningPathTitle,
    progress: e.progressPercentage,
  }));

  return (
    <WorkspaceLayout
      eyebrow="Learner Dashboard"
      title={`Welcome back, ${firstName}.`}
      subtitle="Track your goals, daily study schedule, actual study hours, and learning-path progress from real database records."
      actions={(
        <>
          <Link to="/learner/explore" className="op-btn op-btn-primary op-btn-sm">
            Explore Resources
          </Link>
          <Link to="/learner/tasks" className="op-btn op-btn-outline op-btn-sm">
            Manage Tasks
          </Link>
        </>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {loading && <div className="op-panel"><p className="op-muted-sm">Loading your study analytics...</p></div>}

      {!loading && analytics && (
        <>
          {/* KPI Summary Strip */}
          <div className="op-kpi-grid">
            <div className="op-kpi-card">
              <span className="op-kpi-label">Today&apos;s Tasks</span>
              <strong className="op-kpi-val">{analytics.todayCompletedTasks}/{analytics.todayTotalTasks}</strong>
              <span className="op-muted-sm">{analytics.dailyCompletionPercentage}% completed today</span>
            </div>
            <div className="op-kpi-card">
              <span className="op-kpi-label">Planned vs Actual (Week)</span>
              <strong className="op-kpi-val">{analytics.actualHoursThisWeek}h / {analytics.plannedHoursThisWeek}h</strong>
              <span className="op-muted-sm">Total actual recorded: {analytics.totalActualHours}h</span>
            </div>
            <div className="op-kpi-card">
              <span className="op-kpi-label">Learning Streak</span>
              <strong className="op-kpi-val">{analytics.learningStreakDays} day{analytics.learningStreakDays === 1 ? '' : 's'}</strong>
              <span className="op-muted-sm">Consistent study days</span>
            </div>
            <div className="op-kpi-card">
              <span className="op-kpi-label">Learning-Path Progress</span>
              <strong className="op-kpi-val">{analytics.averagePathProgressPercentage}%</strong>
              <span className="op-muted-sm">{analytics.totalEnrolledPaths} enrolled · {analytics.bookmarkCount} bookmarks</span>
            </div>
          </div>

          {/* Active Study Goal + Today's Tasks + Upcoming Reminders */}
          <div className="op-two-col">
            <div className="op-panel">
              <div className="op-panel-head">
                <h2>Current Learning Goal & Today&apos;s Tasks</h2>
                <Link to="/learner/goals" className="op-link-sm">Configure goal</Link>
              </div>

              {analytics.activeGoal ? (
                <div className="op-goal-summary">
                  <strong>{analytics.activeGoal.goalTitle}</strong>
                  <p className="op-muted-sm">
                    {analytics.activeGoal.subject} · {analytics.activeGoal.dailyMinutes} min/day
                    ({analytics.activeGoal.tutorialMinutes}m tutorial, {analytics.activeGoal.practiceMinutes}m practice, {analytics.activeGoal.projectMinutes}m project)
                  </p>
                </div>
              ) : (
                <div className="op-empty-box">
                  <i className="bi bi-bullseye" aria-hidden="true"></i>
                  <span>No active study goal yet. <Link to="/learner/goals">Create a goal</Link> or adopt a plan in <Link to="/learner/community">Community</Link>.</span>
                </div>
              )}

              <h3 className="op-subhead">Today&apos;s Tasks</h3>
              {analytics.todayTasks.length === 0 ? (
                <p className="op-muted-sm">No tasks scheduled for today. Add one in the <Link to="/learner/tasks">Task Manager</Link>.</p>
              ) : (
                <ul className="op-task-check-list">
                  {analytics.todayTasks.map((task) => (
                    <li key={task.id} className="op-task-check-item">
                      <label className="op-check-label">
                        <input
                          type="checkbox"
                          checked={task.status === 'COMPLETED'}
                          onChange={() => handleToggleTask(task)}
                        />
                        <span className={task.status === 'COMPLETED' ? 'op-strike' : ''}>
                          <strong>{task.title}</strong> ({task.category} · {task.plannedMinutes} min)
                        </span>
                      </label>
                      <span className={`op-badge op-status-${task.status.toLowerCase()}`}>{task.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="op-panel">
              <div className="op-panel-head">
                <h2>Upcoming Reminders & Recent Activity</h2>
                <Link to="/learner/tasks" className="op-link-sm">Log study session</Link>
              </div>

              <h3 className="op-subhead">Reminders</h3>
              {analytics.upcomingReminders.length === 0 ? (
                <p className="op-muted-sm">No upcoming task reminders.</p>
              ) : (
                <ul className="op-simple-list">
                  {analytics.upcomingReminders.map((t) => (
                    <li key={t.id}>
                      <strong>{t.title}</strong> — {t.scheduledDate} at {t.reminderTime || '19:00'}
                    </li>
                  ))}
                </ul>
              )}

              <h3 className="op-subhead">Recent Learning Activity</h3>
              {analytics.recentActivity.length === 0 ? (
                <p className="op-muted-sm">Record a study session or complete a learning-path step to see activity here.</p>
              ) : (
                <ul className="op-simple-list">
                  {analytics.recentActivity.map((act, idx) => (
                    <li key={idx}>
                      <strong>{act.title}</strong> — <span className="op-muted-sm">{act.detail}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* 7 Real-Data Graphs */}
          <div className="op-chart-grid">
            <article className="op-panel">
              <h2>1. Daily Learning Activity (14 Days)</h2>
              <p className="op-muted-sm">Actual recorded minutes per day from study sessions.</p>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <LineChart data={analytics.dailyActivity14Days}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="actualMinutes" name="Actual Minutes" stroke="#0E4F4A" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="op-panel">
              <h2>2. Weekly Planned vs Actual Study Time</h2>
              <p className="op-muted-sm">Planned task minutes compared separately with recorded actual minutes.</p>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={analytics.weeklyPlannedVsActual}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="plannedMinutes" name="Planned (min)" fill="#9FD3CA" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actualMinutes" name="Actual (min)" fill="#0E4F4A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="op-panel">
              <h2>3. Monthly Task Completion</h2>
              <p className="op-muted-sm">Completed, pending, and missed tasks across recent 4 weeks.</p>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={analytics.monthlyCompletion}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                    <XAxis dataKey="weekLabel" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="completedTasks" name="Completed" stackId="a" fill="#0E4F4A" />
                    <Bar dataKey="pendingTasks" name="Pending" stackId="a" fill="#9FD3CA" />
                    <Bar dataKey="missedTasks" name="Missed" stackId="a" fill="#D97757" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="op-panel">
              <h2>4. Category Time Distribution (Planned vs Actual)</h2>
              <p className="op-muted-sm">Tutorial, Practice, Project, and Revision minutes.</p>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie
                      data={analytics.categoryDistribution}
                      dataKey="plannedMinutes"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={78}
                      label
                    >
                      {analytics.categoryDistribution.map((entry, idx) => (
                        <Cell key={entry.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="op-panel">
              <h2>5. Learning Consistency (Tasks Completed / Day)</h2>
              <p className="op-muted-sm">Number of completed tasks over the past 14 days.</p>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={analytics.dailyActivity14Days}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="completedTasks" name="Completed Tasks" fill="#247B73" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="op-panel">
              <h2>6. Learning-Path Progress</h2>
              <p className="op-muted-sm">Completion percentage for each enrolled roadmap.</p>
              {pathChartData.length === 0 ? (
                <div className="op-empty-box">
                  <span>Enroll in a <Link to="/learner/paths">Learning Path</Link> to track roadmap progress.</span>
                </div>
              ) : (
                <div className="op-chart-wrap">
                  <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={pathChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                      <XAxis type="number" domain={[0, 100]} />
                      <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="progress" name="Progress %" fill="#0E4F4A" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>
          </div>

          {/* 7. Calendar Activity Heatmap + Accessible Text Summary */}
          <article className="op-panel">
            <div className="op-panel-head">
              <div>
                <h2>7. 30-Day Study Activity Heatmap</h2>
                <p className="op-muted-sm">Darker teal squares indicate more actual study minutes or completed tasks.</p>
              </div>
              <Link to="/learner/calendar" className="op-link-sm">Open full calendar</Link>
            </div>
            <div className="op-heatmap-grid" role="list" aria-label="30-day study consistency heatmap">
              {analytics.calendarHeatmap30Days.map((day) => (
                <div
                  key={day.date}
                  role="listitem"
                  className={`op-heat-cell op-heat-${day.intensity}`}
                  title={`${day.date}: ${day.actualMinutes} min studied, ${day.completedTasks} tasks completed`}
                  aria-label={`${day.date}: ${day.actualMinutes} minutes, ${day.completedTasks} tasks completed`}
                >
                  <span>{day.date.slice(8)}</span>
                </div>
              ))}
            </div>
          </article>

          {/* Recommended Resources & Bookmarks */}
          <div className="op-two-col">
            <div className="op-panel">
              <div className="op-panel-head">
                <h2>Recommended For You</h2>
                <Link to="/learner/explore" className="op-link-sm">Browse all</Link>
              </div>
              {recommendations.length === 0 ? (
                <p className="op-muted-sm">No approved recommendations yet.</p>
              ) : (
                <ul className="op-rec-list">
                  {recommendations.slice(0, 3).map((rec) => (
                    <li key={rec.resource.id} className="op-rec-item">
                      <Link to={`/learner/resources/${rec.resource.id}`}><strong>{rec.resource.title}</strong></Link>
                      <p className="op-muted-sm">{rec.matchReasons.join(' · ')}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="op-panel">
              <div className="op-panel-head">
                <h2>Saved Bookmarks</h2>
                <Link to="/learner/bookmarks" className="op-link-sm">View all ({bookmarks.length})</Link>
              </div>
              {bookmarks.length === 0 ? (
                <p className="op-muted-sm">Bookmark resources from Explore to revisit them quickly.</p>
              ) : (
                <ul className="op-simple-list">
                  {bookmarks.slice(0, 4).map((bm) => (
                    <li key={bm.id}>
                      <Link to={`/learner/resources/${bm.resource.id}`}><strong>{bm.resource.title}</strong></Link>
                      <span className="op-muted-sm"> · {bm.resource.language}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </WorkspaceLayout>
  );
}
