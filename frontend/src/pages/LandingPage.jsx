import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from '../utils/roles';

const PROBLEMS = [
  {
    icon: 'bi-translate',
    title: 'Language barriers',
    text: 'A great resource is useless if it is not in a language the learner can comfortably understand.',
  },
  {
    icon: 'bi-wifi-off',
    title: 'Poor connectivity',
    text: 'Large videos and heavy pages are hard to open on slow or limited internet connections.',
  },
  {
    icon: 'bi-layers',
    title: 'Different knowledge levels',
    text: 'Learners start from different places, but most platforms offer the same content to everyone.',
  },
  {
    icon: 'bi-universal-access-circle',
    title: 'Accessibility gaps',
    text: 'Captions, transcripts, readable formats and accessible design are often missing or unknown.',
  },
];

const SOLUTION_FEATURES = [
  {
    icon: 'bi-compass',
    title: 'Discover what fits you',
    text: 'Search and filter resources by topic, language, level, format and low-bandwidth support — with accessibility details clearly shown.',
  },
  {
    icon: 'bi-signpost-split',
    title: 'Follow a structured path',
    text: 'Enroll in learning paths that arrange resources in a sensible order, with clear prerequisites and steady progress.',
  },
  {
    icon: 'bi-graph-up-arrow',
    title: 'Track your own progress',
    text: 'Bookmark useful resources and record each completed step. Later modules will add study goals, a planner and progress graphs.',
  },
];

const ROLES = [
  {
    icon: 'bi-mortarboard',
    tag: 'Learner',
    title: 'Learn at your own pace',
    text: 'Learners drive their own journey and choose resources that match their needs.',
    points: [
      'Search and filter educational resources.',
      'Set learning preferences such as language.',
      'Bookmark resources and enroll in learning paths.',
      'Track learning progress; goals and study schedules arrive in future modules.',
    ],
  },
  {
    icon: 'bi-journal-plus',
    tag: 'Content Contributor',
    title: 'Share and structure knowledge',
    text: 'Contributors add quality resources and organise them into learning paths.',
    points: [
      'Submit educational resources with complete metadata.',
      'Describe language, level, format, duration, file size and accessibility.',
      'Create structured learning paths.',
      'Correct resources according to reviewer feedback.',
    ],
  },
  {
    icon: 'bi-shield-check',
    tag: 'Content Reviewer',
    title: 'Protect quality and access',
    text: 'Reviewers make sure resources are complete, accessible and ready for learners.',
    points: [
      'Check resource metadata for completeness.',
      'Verify accessibility information with a checklist.',
      'Approve resources or request corrections.',
      'View learning-access analytics.',
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    icon: 'bi-upload',
    title: 'Contributor submits',
    text: 'A resource is added with its language, level, format, duration, file size, URL and accessibility details.',
  },
  {
    icon: 'bi-clipboard2-check',
    title: 'Reviewer checks',
    text: 'The reviewer verifies the metadata and completes an accessibility checklist.',
  },
  {
    icon: 'bi-patch-check',
    title: 'Reviewer approves',
    text: 'Approved resources move toward publishing. Corrections are requested when something is missing.',
  },
  {
    icon: 'bi-compass',
    title: 'Learner discovers',
    text: 'Learners find published resources through filters that match their language, level and bandwidth.',
  },
  {
    icon: 'bi-graph-up-arrow',
    title: 'Learner progresses',
    text: 'A learner enrolls in a learning path and each completed step is recorded as progress.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="op-hero">
        <div className="op-container op-hero-grid">
          <div className="op-hero-copy">
            <span className="op-pill">
              <i className="bi bi-compass" aria-hidden="true"></i>
              Inclusive Learning Access Platform
            </span>

            <h1>
              Your goals.<br />
              Your pace.<br />
              <span className="op-hero-accent">Your path.</span>
            </h1>

            <p className="op-hero-lead">
              OpenPath helps every learner find educational resources that fit their language,
              connectivity, knowledge level and accessibility needs — then follow a learning path
              at their own pace.
            </p>

            <div className="op-hero-actions">
              {isAuthenticated ? (
                <Link to={getRoleHome(user.role)} className="op-btn op-btn-primary op-btn-lg">
                  Go to your dashboard
                  <i className="bi bi-arrow-right" aria-hidden="true"></i>
                </Link>
              ) : (
                <>
                  <Link to="/register" className="op-btn op-btn-primary op-btn-lg">
                    Start your path
                    <i className="bi bi-arrow-right" aria-hidden="true"></i>
                  </Link>
                  <Link to="/login" className="op-btn op-btn-outline op-btn-lg">
                    I already have an account
                  </Link>
                </>
              )}
            </div>

            <div className="op-hero-points">
              <span><i className="bi bi-check2-circle" aria-hidden="true"></i> Language-aware discovery</span>
              <span><i className="bi bi-check2-circle" aria-hidden="true"></i> Low-bandwidth friendly</span>
              <span><i className="bi bi-check2-circle" aria-hidden="true"></i> Accessibility-first</span>
            </div>
          </div>

          <div className="op-hero-visual">
            <div className="op-visual-blob" aria-hidden="true"></div>
            <div className="op-visual-card">
              <div className="op-visual-head">
                <div>
                  <span className="op-visual-kicker">A learning path, built around you</span>
                  <h2>From goal to progress</h2>
                </div>
                <span className="op-visual-icon" aria-hidden="true">
                  <i className="bi bi-signpost-split"></i>
                </span>
              </div>

              <ol className="op-visual-steps">
                <li>
                  <span className="op-step-num">1</span>
                  <div>
                    <strong>Set your goal</strong>
                    <p>Tell OpenPath what you want to learn and the language you prefer.</p>
                  </div>
                </li>
                <li>
                  <span className="op-step-num">2</span>
                  <div>
                    <strong>Find accessible resources</strong>
                    <p>Filter by language, level, format and low-bandwidth support.</p>
                  </div>
                </li>
                <li>
                  <span className="op-step-num">3</span>
                  <div>
                    <strong>Learn and track progress</strong>
                    <p>Follow a learning path and mark each step as you complete it.</p>
                  </div>
                </li>
              </ol>

              <div className="op-visual-foot">
                <i className="bi bi-universal-access-circle" aria-hidden="true"></i>
                Designed for different languages, levels, devices and bandwidth.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Problem ---------- */}
      <section id="problem" className="op-section op-section-cream">
        <div className="op-container">
          <div className="op-section-head">
            <span className="op-eyebrow">The challenge</span>
            <h2>Learning is everywhere. Access is not.</h2>
            <p>
              Many motivated learners give up not because they lack ability, but because the right
              resource is hard to find, understand or open.
            </p>
          </div>

          <div className="op-card-grid op-card-grid-4">
            {PROBLEMS.map((problem) => (
              <article className="op-info-card" key={problem.title}>
                <span className="op-icon-tile">
                  <i className={`bi ${problem.icon}`} aria-hidden="true"></i>
                </span>
                <h3>{problem.title}</h3>
                <p>{problem.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Solution ---------- */}
      <section id="solution" className="op-section">
        <div className="op-container">
          <div className="op-section-head">
            <span className="op-eyebrow">Our solution</span>
            <h2>One clear path, shaped around every learner.</h2>
            <p>
              OpenPath brings accessible resources, structured learning paths and clear progress
              tracking into a single, simple experience.
            </p>
          </div>

          <div className="op-card-grid op-card-grid-3">
            {SOLUTION_FEATURES.map((feature) => (
              <article className="op-feature-card" key={feature.title}>
                <span className="op-icon-tile">
                  <i className={`bi ${feature.icon}`} aria-hidden="true"></i>
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>

          <p className="op-section-note">
            <i className="bi bi-check-circle" aria-hidden="true"></i>
            OpenPath includes secure JWT + BCrypt authentication, verified resource discovery,
            structured learning paths, personalized study planner, progress graphs, and a
            context-aware AI study companion.
          </p>
        </div>
      </section>

      {/* ---------- Roles ---------- */}
      <section id="roles" className="op-section op-section-cream">
        <div className="op-container">
          <div className="op-section-head">
            <span className="op-eyebrow">Three clear roles</span>
            <h2>Built for every side of learning access.</h2>
            <p>
              OpenPath has exactly three primary roles. Each role sees a different dashboard and
              can use only the actions meant for it.
            </p>
          </div>

          <div className="op-card-grid op-card-grid-3">
            {ROLES.map((role) => (
              <article className="op-role-card" key={role.tag}>
                <div className="op-role-top">
                  <span className="op-icon-tile">
                    <i className={`bi ${role.icon}`} aria-hidden="true"></i>
                  </span>
                  <span className="op-role-tag">{role.tag}</span>
                </div>
                <h3>{role.title}</h3>
                <p>{role.text}</p>
                <ul className="op-role-list">
                  {role.points.map((point) => (
                    <li key={point}>
                      <i className="bi bi-check2" aria-hidden="true"></i>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Workflow ---------- */}
      <section id="workflow" className="op-section">
        <div className="op-container">
          <div className="op-section-head">
            <span className="op-eyebrow">Business workflow</span>
            <h2>How a resource finds its way to learners.</h2>
            <p>
              Quality is checked before discovery. Every published resource passes through an
              accessibility review first.
            </p>
          </div>

          <ol className="op-workflow">
            {WORKFLOW_STEPS.map((step, index) => (
              <li className="op-workflow-step" key={step.title}>
                <div className="op-workflow-top">
                  <span className="op-workflow-num">{index + 1}</span>
                  <i className={`bi ${step.icon}`} aria-hidden="true"></i>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>

          <p className="op-section-note">
            <i className="bi bi-check-circle" aria-hidden="true"></i>
            Live workflow: contributors submit metadata, reviewers verify the 6-item accessibility
            checklist, and only approved resources appear in learner discovery.
          </p>
        </div>
      </section>

      {/* ---------- SDG ---------- */}
      <section id="impact" className="op-section op-sdg-section">
        <div className="op-container">
          <div className="op-sdg-panel">
            <div className="op-sdg-copy">
              <span className="op-eyebrow op-eyebrow-light">Inclusion by design</span>
              <h2>Aligned with SDG 4 and SDG 10.</h2>
              <p>
                OpenPath is designed to support inclusive quality education and help reduce
                inequalities in learning access. Language preferences, accessibility information
                and low-bandwidth discovery are practical ways to include learners who are often
                left behind.
              </p>
              <p className="op-sdg-honesty">
                Day 1 is a foundation, not an impact claim. We will measure educational outcomes
                only after real usage data is collected.
              </p>
            </div>

            <div className="op-sdg-cards">
              <div className="op-sdg-card">
                <span className="op-sdg-number">4</span>
                <div>
                  <h3>Quality Education</h3>
                  <p>
                    Language-aware discovery and low-bandwidth friendly resources aim to make
                    learning more accessible to more learners.
                  </p>
                </div>
              </div>
              <div className="op-sdg-card">
                <span className="op-sdg-number">10</span>
                <div>
                  <h3>Reduced Inequalities</h3>
                  <p>
                    Accessibility details and multi-language filtering aim to include learners
                    with different abilities, languages and connectivity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="op-cta-section">
        <div className="op-container">
          <div className="op-cta-panel">
            <div>
              <span className="op-eyebrow">Start today</span>
              <h2>Your goals. Your pace. Your path.</h2>
              <p>
                {isAuthenticated
                  ? 'Your role-based dashboard is ready whenever you are.'
                  : 'Create a learner account and step into your OpenPath dashboard.'}
              </p>
            </div>
            <div className="op-cta-actions">
              {isAuthenticated ? (
                <Link to={getRoleHome(user.role)} className="op-btn op-btn-primary op-btn-lg">
                  Open dashboard
                  <i className="bi bi-arrow-right" aria-hidden="true"></i>
                </Link>
              ) : (
                <>
                  <Link to="/register" className="op-btn op-btn-primary op-btn-lg">
                    Create learner account
                    <i className="bi bi-arrow-right" aria-hidden="true"></i>
                  </Link>
                  <Link to="/login" className="op-btn op-btn-outline op-btn-lg">Sign in</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
