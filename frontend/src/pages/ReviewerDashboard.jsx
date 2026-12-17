import DashboardLayout from '../components/DashboardLayout';
import PlannedCard from '../components/PlannedCard';
import { useAuth } from '../context/AuthContext';

const PLANNED_FEATURES = [
  {
    icon: 'bi-clipboard2-check',
    title: 'Review queue',
    description: 'Inspect submitted resources and verify that all required metadata is complete and accurate.',
    emptyText: 'The review queue is empty — reviewer workflow features are planned for Day 2.',
  },
  {
    icon: 'bi-universal-access-circle',
    title: 'Accessibility verification',
    description: 'Complete a structured accessibility checklist, then approve a resource or request corrections.',
    emptyText: 'No resources to review yet — accessibility reviews are planned for Day 2.',
  },
  {
    icon: 'bi-bar-chart-line',
    title: 'Accessibility analytics',
    description: 'View learning-access reports that clearly separate resource views from completed learning activities.',
    emptyText: 'No analytics yet — accessibility reporting is planned for Day 2.',
  },
];

export default function ReviewerDashboard() {
  const { user } = useAuth();
  const firstName = user.name.split(' ')[0];

  return (
    <DashboardLayout
      role="REVIEWER"
      eyebrow="Reviewer dashboard"
      title={`Welcome, ${firstName}.`}
      subtitle="Verify resource metadata and accessibility so learners can trust what they discover."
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
