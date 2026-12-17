/**
 * Maps each role to its dashboard page.
 */
export function getRoleHome(role) {
  if (role === 'CONTRIBUTOR') {
    return '/dashboard/contributor';
  }
  if (role === 'REVIEWER') {
    return '/dashboard/reviewer';
  }
  return '/dashboard/learner';
}

/**
 * Converts LEARNER -> "Learner", CONTRIBUTOR -> "Contributor", etc.
 */
export function formatRole(role) {
  if (!role) {
    return 'Member';
  }
  return role.charAt(0) + role.slice(1).toLowerCase();
}

/**
 * Returns up to two initials for the avatar circle.
 * Example: "Asha Rao" -> "AR"
 */
export function getInitials(name) {
  if (!name) {
    return 'OP';
  }

  const words = name.trim().split(' ').filter(Boolean);
  if (words.length === 0) {
    return 'OP';
  }

  let initials = words[0].charAt(0);
  if (words.length > 1) {
    initials += words[words.length - 1].charAt(0);
  }
  return initials.toUpperCase();
}

/**
 * Formats an ISO date for display, e.g. "17 Dec 2026".
 */
export function formatDate(value) {
  if (!value) {
    return '—';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
