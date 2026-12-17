import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { downloadAccessibilityCsv, getAccessibilityReport } from '../../api/reviewerApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function ReviewerAnalyticsPage() {
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    status: '',
    topic: '',
  });
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  async function loadReport(current = filters) {
    setError('');
    try {
      const params = {};
      if (current.startDate) params.startDate = current.startDate;
      if (current.endDate) params.endDate = current.endDate;
      if (current.status) params.status = current.status;
      if (current.topic.trim()) params.topic = current.topic.trim();
      const data = await getAccessibilityReport(params);
      setReport(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load accessibility analytics.'));
    }
  }

  useEffect(() => {
    loadReport(filters);
  }, []);

  async function handleExportCsv() {
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.status) params.status = filters.status;
      if (filters.topic.trim()) params.topic = filters.topic.trim();

      const blob = await downloadAccessibilityCsv(params);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'openpath-accessibility-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not export CSV report.'));
    }
  }

  const accessibilityData = report ? [
    { name: 'Low Bandwidth', count: report.lowBandwidthApprovedResources },
    { name: 'Captions', count: report.captionsCoveredResources },
    { name: 'Transcripts', count: report.transcriptsCoveredResources },
    { name: 'Keyboard Nav', count: report.keyboardNavigableResources },
    { name: 'Alt Text', count: report.altTextCoveredResources },
    { name: 'Contrast', count: report.readableContrastResources },
    { name: 'Accessible Fmt', count: report.accessibleFormatResources },
  ] : [];

  const funnelData = report ? [
    { stage: 'Resource Views', count: report.totalResourceViews },
    { stage: 'Path Enrollments', count: report.totalLearningPathEnrollments },
    { stage: 'Paths Started', count: report.learningPathsStarted },
    { stage: 'Steps Completed', count: report.totalLearningStepsCompleted },
    { stage: 'Paths Completed', count: report.learningPathsCompleted },
  ] : [];

  return (
    <WorkspaceLayout
      eyebrow="SDG 4 & SDG 10 Reporting"
      title="Accessibility Analytics & Reports"
      subtitle="All metrics come directly from MySQL records. Resource views are strictly separated from learning-path starts and completions."
      actions={(
        <button type="button" className="op-btn op-btn-primary op-btn-sm" onClick={handleExportCsv}>
          <i className="bi bi-download" aria-hidden="true"></i>
          Export CSV Report
        </button>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}

      <form
        className="op-panel op-filter-grid"
        onSubmit={(e) => {
          e.preventDefault();
          loadReport(filters);
        }}
      >
        <div className="op-field">
          <label htmlFor="rep-start">Start date</label>
          <input id="rep-start" type="date" className="op-input" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
        </div>
        <div className="op-field">
          <label htmlFor="rep-end">End date</label>
          <input id="rep-end" type="date" className="op-input" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
        </div>
        <div className="op-field">
          <label htmlFor="rep-status">Status</label>
          <select id="rep-status" className="op-input op-select" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All statuses</option>
            <option value="PENDING_REVIEW">PENDING REVIEW</option>
            <option value="CHANGES_REQUESTED">CHANGES REQUESTED</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
        <div className="op-field">
          <label htmlFor="rep-topic">Topic / Category</label>
          <input id="rep-topic" className="op-input" placeholder="e.g. Java" value={filters.topic} onChange={(e) => setFilters({ ...filters, topic: e.target.value })} />
        </div>
        <div className="op-btn-row">
          <button type="submit" className="op-btn op-btn-primary op-btn-sm">Apply Filters</button>
        </div>
      </form>

      {report && (
        <>
          <div className="op-kpi-grid">
            <div className="op-kpi-card">
              <span className="op-kpi-label">Submitted / Reviewed</span>
              <strong className="op-kpi-val">{report.totalSubmittedResources} / {report.totalReviewedResources}</strong>
            </div>
            <div className="op-kpi-card">
              <span className="op-kpi-label">Approved & Published</span>
              <strong className="op-kpi-val">{report.approvedAndPublishedResources}</strong>
            </div>
            <div className="op-kpi-card">
              <span className="op-kpi-label">Resource Views</span>
              <strong className="op-kpi-val">{report.totalResourceViews}</strong>
            </div>
            <div className="op-kpi-card">
              <span className="op-kpi-label">Steps / Paths Completed</span>
              <strong className="op-kpi-val">{report.totalLearningStepsCompleted} / {report.learningPathsCompleted}</strong>
            </div>
          </div>

          <div className="op-chart-grid">
            <article className="op-panel">
              <h2>Resources by Language</h2>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={report.resourcesByLanguage}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0E4F4A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="op-panel">
              <h2>Resources by Format</h2>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={report.resourcesByFormat}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#247B73" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="op-panel">
              <h2>Accessibility & Low-Bandwidth Coverage (Published)</h2>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={accessibilityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0E4F4A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="op-panel">
              <h2>Views vs Enrollments vs Completions (Separate Metrics)</h2>
              <div className="op-chart-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={funnelData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                    <XAxis dataKey="stage" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#5AA39B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </div>

          <div className="op-section-note" role="note">
            <i className="bi bi-info-circle" aria-hidden="true"></i>
            <span>{report.sdgNote}</span>
          </div>

          <section className="op-panel" aria-label="Metric Definitions">
            <h2>Dashboard Metric Definitions (SDG 4 &amp; SDG 10)</h2>
            <div className="op-table-wrap">
              <table className="op-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Exact Database Definition</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>Submitted Resources</td><td>All resources submitted by Contributors matching the active date, status, and topic filters.</td></tr>
                  <tr><td>Total Accessibility Reviews</td><td>Verified 6-item checklist audits recorded by Reviewers in <code>accessibility_reviews</code>.</td></tr>
                  <tr><td>Approved &amp; Published</td><td>Resources whose status is <code>APPROVED</code> and <code>published = true</code>; only these appear to Learners.</td></tr>
                  <tr><td>Low-Bandwidth &amp; Accessibility Coverage</td><td>Counts of published resources verified as low-bandwidth friendly or supporting captions, transcripts, keyboard navigation, alt text, readable contrast, and accessible format.</td></tr>
                  <tr><td>Resource Views</td><td>Distinct page-open/view events recorded in <code>resource_views</code> (never counted as learning completion).</td></tr>
                  <tr><td>Path Enrollments / Starts</td><td>Enrollments in <code>enrollments</code> vs enrollments with <code>progressPercentage &gt; 0</code>.</td></tr>
                  <tr><td>Steps / Paths Completed</td><td>Explicit learner-checked step completions in <code>progress_records</code> and 100% completed paths in <code>enrollments</code>.</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </WorkspaceLayout>
  );
}
