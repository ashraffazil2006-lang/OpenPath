import DashboardLayout from '../components/DashboardLayout';
import PlannedCard from '../components/PlannedCard';
import { useAuth } from '../context/AuthContext';

const PLANNED_FEATURES = [
  {
    icon: 'bi-compass',
    title: 'Discover resources',
    description: 'Search and filter educational resources by topic, language, level, format and low-bandwidth support.',
    emptyText: 'No search results yet — resource discovery is not built on Day 1.',
  },
  {
    icon: 'bi-signpost-split',
    title: 'Learning paths',
    description: 'Enroll in structured learning paths and work through approved resources one step at a time.',
    emptyText: 'No enrollments yet — learning paths are planned for Day 2.',
  },
  {
    icon: 'bi-bookmark-heart',
    title: 'Bookmarks & progress',
    description: 'Save resources you want to revisit and keep a record of every completed learning step.',
    emptyText: 'No bookmarks or progress yet — this feature is planned for Day 2.',
  },
];

export default function LearnerDashboard() {
  const { user } = useAuth();
  const firstName = user.name.split(' ')[0];

  return (
    <DashboardLayout
      role="LEARNER"
      eyebrow="Learner dashboard"
      title={`Welcome back, ${firstName}.`}
      subtitle="Your starting point for discovering accessible resources and following learning paths at your own pace."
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
