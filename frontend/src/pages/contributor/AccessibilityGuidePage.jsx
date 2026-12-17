import { Link } from 'react-router-dom';
import WorkspaceLayout from '../../components/WorkspaceLayout';

const ITEMS = [
  {
    title: '1. Captions',
    detail: 'All video or audio resources should include accurate closed captions or clear synchronized subtitles.',
  },
  {
    title: '2. Transcripts',
    detail: 'Provide a full text transcript or link to readable notes so low-bandwidth and deaf/hard-of-hearing learners can study.',
  },
  {
    title: '3. Keyboard Navigation',
    detail: 'Interactive websites and practice exercises should work using Tab, Enter, and Arrow keys without a mouse.',
  },
  {
    title: '4. Alternative Text for Images',
    detail: 'Diagrams, charts, and screenshots must include descriptive alt text or captions explaining the concept.',
  },
  {
    title: '5. Readable Colour Contrast',
    detail: 'Text and backgrounds must maintain strong contrast (at least WCAG AA 4.5:1) and avoid conveying meaning by color alone.',
  },
  {
    title: '6. Accessible Document Formats',
    detail: 'PDFs must have selectable text and clear headings rather than blurry image scans, and respect copyright/open licenses.',
  },
];

export default function AccessibilityGuidePage() {
  return (
    <WorkspaceLayout
      eyebrow="Quality Standards"
      title="Contributor Accessibility Checklist"
      subtitle="Every submission is checked against these six criteria by a Content Reviewer before publication."
      actions={<Link to="/contributor/add-resource" className="op-btn op-btn-primary op-btn-sm">Submit a Resource</Link>}
    >
      <div className="op-card-grid op-card-grid-2">
        {ITEMS.map((item) => (
          <article key={item.title} className="op-panel">
            <h2>{item.title}</h2>
            <p className="op-muted-sm">{item.detail}</p>
          </article>
        ))}
      </div>
    </WorkspaceLayout>
  );
}
