/** The four links of the nav bar, in order (spec 4.3). The home link is separate. */
export interface NavItem {
  label: string;
  /** Site path without the base, as given to `href()`. */
  path: string;
}

export const navItems: NavItem[] = [
  { label: 'about', path: '/about' },
  { label: 'projects', path: '/projects' },
  { label: 'blog', path: '/blog' },
  { label: 'contact', path: '/contact' },
];
