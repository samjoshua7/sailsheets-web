// Single source of truth for desktop side nav and mobile bottom bar.
// Future sections (e.g. Study Materials) can be added here in one line.
export const NAV_ITEMS = [
  {
    id: 'workboard',
    label: 'WorkBoard',
    to: '/',
    roles: ['student', 'editor', 'admin'],
    icon: 'board',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    to: '/calendar',
    roles: ['student', 'editor', 'admin'],
    icon: 'calendar',
  },
  {
    id: 'admin',
    label: 'Admin',
    to: '/admin',
    roles: ['admin'],
    icon: 'admin',
  },
  {
    id: 'profile',
    label: 'Profile',
    to: '/profile',
    roles: ['student', 'editor', 'admin'],
    icon: 'profile',
  },
  {
    id: 'settings',
    label: 'Settings',
    to: '/settings',
    roles: ['student', 'editor', 'admin'],
    icon: 'settings',
  },
];

export function getNavItemsForRole(role) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}
