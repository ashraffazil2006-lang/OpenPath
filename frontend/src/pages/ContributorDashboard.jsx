import DashboardLayout from '../components/DashboardLayout';
import PlannedCard from '../components/PlannedCard';
import { useAuth } from '../context/AuthContext';

const PLANNED_FEATURES = [
  {
    icon: 'bi-plus-square',
    title: 'Submit a resource',
    description: 'Add a resource with its title, topic, language, level, format, duration, file size, URL and accessibility information.',
    emptyText: 'No submissions yet — resource submission is planned for Day 2.',
  },
  {
    icon: 'bi-diagram-3',
    title: 'Build learning paths',
    description: 'Arrange approved resources into ordered learning paths with clear prerequisites and no circular dependencies.',
    emptyText: 'No learning paths yet — path creation is planned for Day 2.',
  },
  {
    icon: 'bi-chat-left-text',
    title: 'Reviewer feedback',
    description: 'See corrections requested by reviewers and update your resources before they are approved.',
    emptyText: 'No reviewer feedback yet — the review workflow is planned for Day 2.',
  },
];

export default function ContributorDashboard() {
  const { user } = useAuth();
  const firstName = user.name.split(' ')[0];

  return (
    <DashboardLayout
      role="CONTRIBUTOR"
      eyebrow="Contributor dashboard"
      title={`Welcome, ${firstName}.`}
      subtitle="Share educational resources and help structure them into clear learning paths for every learner."
    >
      {PLANNED_FEATURES.map((feature) => (
        <PlannedCard
          key={feature.title}
          icon={feature.icon}
          title={feature.title}
          description={feature.description}
          emptyText={feature.emptyText}
        />
      ))}
    </DashboardLayout>
  );
}
