import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import {
  adoptStudyPlan,
  searchExperiences,
  shareExperience,
  submitContentReport,
  toggleBookmarkExperience,
  toggleHelpfulExperience,
} from '../../api/communityApi';
import { getApiErrorMessage } from '../../utils/apiError';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function CommunityPage() {
  const navigate = useNavigate();
  const [experiences, setExperiences] = useState([]);
  const [topicFilter, setTopicFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [adoptingExp, setAdoptingExp] = useState(null);
  const [adoptForm, setAdoptForm] = useState({
    startDate: todayIso(),
    durationDays: 14,
    dailyMinutes: 120,
    preferredDays: 'MON,TUE,WED,THU,FRI',
  });

  const [showShareForm, setShowShareForm] = useState(false);
  const [shareForm, setShareForm] = useState({
    topic: 'Java',
    title: '',
    initialLevel: 'BEGINNER',
    studyDurationDays: 30,
    dailyStudyHours: 2.5,
    dailyScheduleSummary: '60m tutorial, 60m practice, 30m revision',
    tutorialMinutes: 60,
    practiceMinutes: 60,
    projectMinutes: 0,
    revisionMinutes: 30,
    whatLearned: '',
    resourcesUsed: '',
    learningTechniques: '',
    tipsAndTricks: '',
    commonMistakes: '',
    practiceStrategies: '',
    projectExperience: '',
    selfReportedAchievement: '',
  });

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadExperiences() {
    setError('');
    try {
      const params = {};
      if (topicFilter.trim()) params.topic = topicFilter.trim();
      if (searchQuery.trim()) params.q = searchQuery.trim();
      const data = await searchExperiences(params);
      setExperiences(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load community experiences.'));
    }
  }

  useEffect(() => {
    loadExperiences();
  }, []);

  async function handleShareSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await shareExperience({
        ...shareForm,
        studyDurationDays: Number(shareForm.studyDurationDays),
        dailyStudyHours: Number(shareForm.dailyStudyHours),
        tutorialMinutes: Number(shareForm.tutorialMinutes),
        practiceMinutes: Number(shareForm.practiceMinutes),
        projectMinutes: Number(shareForm.projectMinutes),
        revisionMinutes: Number(shareForm.revisionMinutes),
      });
      setMessage('Your learning experience was shared with the community!');
      setShowShareForm(false);
      await loadExperiences();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not share learning experience.'));
    }
  }

  async function handleAdoptSubmit(e) {
    e.preventDefault();
    if (!adoptingExp) return;
    setError('');
    try {
      await adoptStudyPlan(adoptingExp.id, {
        ...adoptForm,
        durationDays: Number(adoptForm.durationDays),
        dailyMinutes: Number(adoptForm.dailyMinutes),
      });
      setAdoptingExp(null);
      setMessage('Study plan adopted into your personal Study Planner! Redirecting...');
      setTimeout(() => navigate('/learner/tasks'), 600);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not adopt study plan.'));
    }
  }

  async function handleReport(expId) {
    const reason = window.prompt('Reason for reporting this community post:');
    if (!reason || reason.trim().length < 5) return;
    try {
      await submitContentReport({ targetType: 'EXPERIENCE', targetId: expId, reason: reason.trim() });
      setMessage('Report submitted for reviewer moderation.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not submit report.'));
    }
  }

  return (
    <WorkspaceLayout
      eyebrow="Community Learning Experiences"
      title="Learn From Peers & Use Their Study Plans"
      subtitle="Read self-reported study journeys, tips, mistakes to avoid, and adopt any schedule directly into your Study Planner."
      actions={(
        <button
          type="button"
          className="op-btn op-btn-primary op-btn-sm"
          onClick={() => setShowShareForm((s) => !s)}
        >
          {showShareForm ? 'Close Form' : 'Share Experience'}
        </button>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {message && <div className="op-alert op-alert-success" role="status">{message}</div>}

      {showShareForm && (
        <form className="op-panel" onSubmit={handleShareSubmit}>
          <h2>Share Your Learning Experience</h2>
          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="exp-topic">Topic</label>
              <input id="exp-topic" className="op-input" value={shareForm.topic} onChange={(e) => setShareForm({ ...shareForm, topic: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="exp-title">Headline</label>
              <input id="exp-title" className="op-input" value={shareForm.title} onChange={(e) => setShareForm({ ...shareForm, title: e.target.value })} placeholder="e.g. How I mastered Java OOP in 21 days" required />
            </div>
            <div className="op-field">
              <label htmlFor="exp-lvl">Initial level</label>
              <select id="exp-lvl" className="op-input op-select" value={shareForm.initialLevel} onChange={(e) => setShareForm({ ...shareForm, initialLevel: e.target.value })}>
                <option value="BEGINNER">BEGINNER</option>
                <option value="INTERMEDIATE">INTERMEDIATE</option>
                <option value="ADVANCED">ADVANCED</option>
              </select>
            </div>
            <div className="op-field">
              <label htmlFor="exp-days">Study duration (days)</label>
              <input id="exp-days" type="number" min="1" className="op-input" value={shareForm.studyDurationDays} onChange={(e) => setShareForm({ ...shareForm, studyDurationDays: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="exp-hrs">Daily study hours</label>
              <input id="exp-hrs" type="number" step="0.5" min="0.5" className="op-input" value={shareForm.dailyStudyHours} onChange={(e) => setShareForm({ ...shareForm, dailyStudyHours: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="exp-sched">Daily schedule summary</label>
              <input id="exp-sched" className="op-input" value={shareForm.dailyScheduleSummary} onChange={(e) => setShareForm({ ...shareForm, dailyScheduleSummary: e.target.value })} required />
            </div>
          </div>

          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="exp-tut">Tutorial (min/day)</label>
              <input id="exp-tut" type="number" min="0" className="op-input" value={shareForm.tutorialMinutes} onChange={(e) => setShareForm({ ...shareForm, tutorialMinutes: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="exp-prac">Practice (min/day)</label>
              <input id="exp-prac" type="number" min="0" className="op-input" value={shareForm.practiceMinutes} onChange={(e) => setShareForm({ ...shareForm, practiceMinutes: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="exp-proj">Project (min/day)</label>
              <input id="exp-proj" type="number" min="0" className="op-input" value={shareForm.projectMinutes} onChange={(e) => setShareForm({ ...shareForm, projectMinutes: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="exp-rev">Revision (min/day)</label>
              <input id="exp-rev" type="number" min="0" className="op-input" value={shareForm.revisionMinutes} onChange={(e) => setShareForm({ ...shareForm, revisionMinutes: e.target.value })} />
            </div>
          </div>

          <div className="op-field">
            <label htmlFor="exp-what">What you learned</label>
            <textarea id="exp-what" rows={2} className="op-input" value={shareForm.whatLearned} onChange={(e) => setShareForm({ ...shareForm, whatLearned: e.target.value })} required />
          </div>
          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="exp-res">Resources used</label>
              <input id="exp-res" className="op-input" value={shareForm.resourcesUsed} onChange={(e) => setShareForm({ ...shareForm, resourcesUsed: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="exp-tech">Learning techniques</label>
              <input id="exp-tech" className="op-input" value={shareForm.learningTechniques} onChange={(e) => setShareForm({ ...shareForm, learningTechniques: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="exp-tips">Tips & tricks</label>
              <input id="exp-tips" className="op-input" value={shareForm.tipsAndTricks} onChange={(e) => setShareForm({ ...shareForm, tipsAndTricks: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="exp-mistakes">Common mistakes</label>
              <input id="exp-mistakes" className="op-input" value={shareForm.commonMistakes} onChange={(e) => setShareForm({ ...shareForm, commonMistakes: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="exp-pstrat">Practice strategies</label>
              <input id="exp-pstrat" className="op-input" value={shareForm.practiceStrategies} onChange={(e) => setShareForm({ ...shareForm, practiceStrategies: e.target.value })} />
            </div>
            <div className="op-field">
              <label htmlFor="exp-pexp">Project experience</label>
              <input id="exp-pexp" className="op-input" value={shareForm.projectExperience} onChange={(e) => setShareForm({ ...shareForm, projectExperience: e.target.value })} />
            </div>
          </div>
          <div className="op-field">
            <label htmlFor="exp-ach">Achievement (labelled as self-reported)</label>
            <input id="exp-ach" className="op-input" value={shareForm.selfReportedAchievement} onChange={(e) => setShareForm({ ...shareForm, selfReportedAchievement: e.target.value })} />
          </div>
          <button type="submit" className="op-btn op-btn-primary op-btn-sm">Publish Experience</button>
        </form>
      )}

      {/* Search Bar */}
      <form
        className="op-panel op-inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          loadExperiences();
        }}
      >
        <input className="op-input" placeholder="Search keywords..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        <input className="op-input" placeholder="Filter by topic (e.g. Java)" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)} />
        <button type="submit" className="op-btn op-btn-primary op-btn-sm">Search</button>
      </form>

      {/* Adopt Study Plan Modal / Panel */}
      {adoptingExp && (
        <form className="op-panel op-panel-highlight" onSubmit={handleAdoptSubmit}>
          <h2>Use This Study Plan: {adoptingExp.title}</h2>
          <p className="op-muted-sm">Customize duration and daily study minutes before adding it to your Study Planner.</p>
          <div className="op-filter-grid">
            <div className="op-field">
              <label htmlFor="ad-start">Start date</label>
              <input id="ad-start" type="date" className="op-input" value={adoptForm.startDate} onChange={(e) => setAdoptForm({ ...adoptForm, startDate: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="ad-days">Duration (days)</label>
              <input id="ad-days" type="number" min="1" max="180" className="op-input" value={adoptForm.durationDays} onChange={(e) => setAdoptForm({ ...adoptForm, durationDays: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="ad-mins">Daily study minutes</label>
              <input id="ad-mins" type="number" min="15" max="720" className="op-input" value={adoptForm.dailyMinutes} onChange={(e) => setAdoptForm({ ...adoptForm, dailyMinutes: e.target.value })} required />
            </div>
            <div className="op-field">
              <label htmlFor="ad-pdays">Preferred days</label>
              <input id="ad-pdays" className="op-input" value={adoptForm.preferredDays} onChange={(e) => setAdoptForm({ ...adoptForm, preferredDays: e.target.value })} required />
            </div>
          </div>
          <div className="op-btn-row">
            <button type="submit" className="op-btn op-btn-primary op-btn-sm">Confirm & Add to My Planner</button>
            <button type="button" className="op-btn op-btn-outline op-btn-sm" onClick={() => setAdoptingExp(null)}>Cancel</button>
          </div>
        </form>
      )}

      {/* Experiences Feed */}
      {experiences.length === 0 ? (
        <div className="op-empty-box">
          <span>No shared learning experiences yet. Click &ldquo;Share Experience&rdquo; to post your study strategy!</span>
        </div>
      ) : (
        <div className="op-stack">
          {experiences.map((exp) => (
            <article key={exp.id} className="op-panel">
              <div className="op-panel-head">
                <div>
                  <div className="op-badge-row">
                    <span className="op-badge op-badge-teal">{exp.topic}</span>
                    <span className="op-badge op-badge-cream">Started at {exp.initialLevel}</span>
                    <span className="op-badge op-badge-neutral">{exp.studyDurationDays} days · {exp.dailyStudyHours}h/day</span>
                  </div>
                  <h2>{exp.title}</h2>
                  <p className="op-muted-sm">Shared by {exp.authorName}</p>
                </div>
                <button
                  type="button"
                  className="op-btn op-btn-primary op-btn-sm"
                  onClick={() => {
                    setAdoptingExp(exp);
                    setAdoptForm({
                      startDate: todayIso(),
                      durationDays: exp.studyDurationDays,
                      dailyMinutes: Math.round(exp.dailyStudyHours * 60),
                      preferredDays: 'MON,TUE,WED,THU,FRI,SAT',
                    });
                  }}
                >
                  Use This Study Plan
                </button>
              </div>

              <p><strong>What they learned:</strong> {exp.whatLearned}</p>
              <p className="op-muted-sm"><strong>Schedule:</strong> {exp.dailyScheduleSummary}</p>
              <p className="op-muted-sm"><strong>Resources used:</strong> {exp.resourcesUsed}</p>
              <p className="op-muted-sm"><strong>Techniques:</strong> {exp.learningTechniques}</p>
              {exp.tipsAndTricks && <p className="op-muted-sm"><strong>Tips:</strong> {exp.tipsAndTricks}</p>}
              {exp.commonMistakes && <p className="op-muted-sm"><strong>Mistakes to avoid:</strong> {exp.commonMistakes}</p>}
              {exp.selfReportedAchievement && (
                <p className="op-self-reported">
                  <strong>Self-reported achievement (unverified):</strong> {exp.selfReportedAchievement}
                </p>
              )}

              <div className="op-btn-row">
                <button
                  type="button"
                  className={`op-btn op-btn-xs ${exp.votedHelpfulByMe ? 'op-btn-primary' : 'op-btn-outline'}`}
                  onClick={async () => {
                    const updated = await toggleHelpfulExperience(exp.id);
                    setExperiences((prev) => prev.map((x) => (x.id === exp.id ? updated : x)));
                  }}
                >
                  Helpful ({exp.helpfulCount})
                </button>
                <button
                  type="button"
                  className="op-btn op-btn-outline op-btn-xs"
                  onClick={async () => {
                    const updated = await toggleBookmarkExperience(exp.id);
                    setExperiences((prev) => prev.map((x) => (x.id === exp.id ? updated : x)));
                  }}
                >
                  {exp.bookmarkedByMe ? 'Saved' : 'Bookmark'}
                </button>
                <button type="button" className="op-btn op-btn-ghost op-btn-xs" onClick={() => handleReport(exp.id)}>
                  Report
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </WorkspaceLayout>
  );
}
