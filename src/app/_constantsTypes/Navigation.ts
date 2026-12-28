export type NavPath = 'mission' | 'careers' | 'support' | 'donate';

export interface NavItem {
  label: string;
  path: string;
  tooltip: string;
}

export const NAV_ITEMS: Record<NavPath, NavItem> = {
  mission: { label: 'Mission', path: '/mission', tooltip: 'Our purpose and goal' },
  careers: { label: 'Careers', path: '/careers', tooltip: 'Join the Movement - Get Real Employment' },
  support: { label: 'Support', path: '/support', tooltip: 'Get in touch with us' },
  donate: { label: 'Donate', path: '/donate', tooltip: 'Let your money speak' }
};

export const GLOBAL_VARIANTS = {
  container: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  },
  itemFadeUp: {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  }
};

export const ACTION_LINKS = {
  blog: '/blog',
  signup: '/a/signup',
  signin: '/auth/signup',
  profile: '/auth/updateProfile',
  jobApplication: '/career',
  donations: '/donate',
  whatWeDo: '/mission',
  business: '/partner',
  contactUs: '/support',
  userDb: '/userDb',
  admin: '/admin',
  seniorAdmin: '/seniorAdmin'
};