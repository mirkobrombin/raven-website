import { reference, apiPath } from './reference';

// The documentation tree: sections across the top, pages and groups down the side. Titles come from each page's front matter, in the
// reader's language, so the tree only names paths.

export type TocNode = { path?: string; group?: string; items?: TocNode[] };
export type Section = { id: string; path: string; items: TocNode[] };

import { pages } from './pages';

// Each section lists its English pages, the section's own first, then by the `order` their front matter gives and by title. The pages
// come from Raven's docs folder, so a page added there joins the tree without a change here.
const sectionPages = (path: string): TocNode[] => pages
  .filter(page => page.lang === 'en' && page.path.startsWith(path) && page.path !== path && !page.path.startsWith('/docs/reference/api/'))
  .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.title.localeCompare(b.title, 'en'))
  .map(page => ({ path: page.path }));

const ids = ['get-started', 'run-apps', 'port-and-ship', 'how-it-works', 'reference', 'contribute'];

export const sections: Section[] = ids.map(id => {
  const path = `/docs/${id}/`;
  const items: TocNode[] = [{ path }, ...sectionPages(path)];
  // The API reference is generated from the code, one page per library.
  if (id === 'reference')
    items.push({ group: 'apiReference', items: [{ path: '/docs/reference/api/' }, ...reference.libraries.map(library => ({ path: apiPath(library.name) }))] });
  return { id, path, items };
});

export const locales = ['en', 'it', 'es'] as const;
export type Locale = typeof locales[number];

export const localeOf = (path: string): Locale => (locales.find(locale => locale !== 'en' && path.startsWith(`/${locale}/`)) ?? 'en');
export const withoutLocale = (path: string) => path.replace(/^\/(it|es)\//, '/');
export const inLocale = (path: string, locale: Locale) => (locale === 'en' ? path : `/${locale}${path}`);

export const sectionOf = (path: string) => sections.find(section => withoutLocale(path).startsWith(section.path));

// The nodes from the top of the section down to the page, for the breadcrumbs and to open the tree where the page is.
export const trail = (nodes: TocNode[], path: string): TocNode[] => {
  for (const node of nodes) {
    if (node.path === path) return [node];
    const below = node.items ? trail(node.items, path) : [];
    if (below.length) return [node, ...below];
  }
  return [];
};

// Every page in reading order, for the previous and next links.
export const flatten = (nodes: TocNode[]): string[] => nodes.flatMap(node => [...(node.path ? [node.path] : []), ...flatten(node.items ?? [])]);
