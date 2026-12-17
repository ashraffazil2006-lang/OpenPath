import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { getLearnerDashboardAnalytics, getStudyTasks } from '../../api/studyPlannerApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [tasks, setTasks] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [error, setError] = useState('');

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startIso = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const endIso = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    async function load() {
      setError('');
      try {
        const [taskData, analyticsData] = await Promise.all([
          getStudyTasks({ startDate: startIso, endDate: endIso }),
          getLearnerDashboardAnalytics(),
        ]);
        setTasks(taskData);
        setHeatmap(analyticsData.calendarHeatmap30Days || []);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load calendar schedule.'));
      }
    }
    load();
  }, [year, month]);

  const tasksByDate = {};
  for (const t of tasks) {
    if (!tasksByDate[t.scheduledDate]) tasksByDate[t.scheduledDate] = [];
    tasksByDate[t.scheduledDate].push(t);
  }

  const leadingBlanks = firstDay.getDay();
  const cells = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) cells.push(d);

  const monthLabel = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <WorkspaceLayout
      eyebrow="Monthly Schedule"
      title="Study Calendar & Consistency Heatmap"
      subtitle="See every scheduled, completed, and missed study task across the month."
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

      <div className="op-panel">
        <div className="op-panel-head">
          <h2>{monthLabel}</h2>
          <div className="op-btn-row">
            <button
              type="button"
              className="op-btn op-btn-outline op-btn-xs"
              onClick={() => {
                if (month === 0) { setYear(year - 1); setMonth(11); } else { setMonth(month - 1); }
              }}
            >
              Prev Month
            </button>
            <button
              type="button"
              className="op-btn op-btn-outline op-btn-xs"
              onClick={() => {
                if (month === 11) { setYear(year + 1); setMonth(0); } else { setMonth(month + 1); }
              }}
            >
              Next Month
            </button>
          </div>
        </div>

        <div className="op-cal-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => <div key={w}>{w}</div>)}
        </div>

        <div className="op-cal-grid">
          {cells.map((day, idx) => {
            if (!day) return <div key={`blank-${idx}`} className="op-cal-cell op-cal-blank"></div>;
            const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayTasks = tasksByDate[iso] || [];
            return (
              <div key={iso} className="op-cal-cell">
                <span className="op-cal-day">{day}</span>
                {dayTasks.slice(0, 3).map((t) => (
                  <div key={t.id} className={`op-cal-pill op-status-${t.status.toLowerCase()}`} title={t.title}>
                    {t.title}
                  </div>
                ))}
                {dayTasks.length > 3 && <span className="op-muted-sm">+{dayTasks.length - 3} more</span>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="op-panel">
        <h2>30-Day Activity Heatmap</h2>
        <div className="op-heatmap-grid">
          {heatmap.map((h) => (
            <div key={h.date} className={`op-heat-cell op-heat-${h.intensity}`} title={`${h.date}: ${h.actualMinutes}m`}>
              <span>{h.date.slice(8)}</span>
            </div>
          ))}
        </div>
      </div>
    </WorkspaceLayout>
  );
}
