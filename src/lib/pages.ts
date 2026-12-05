import { reference, apiPath } from './reference';
import { parseFrontmatter } from 'astro/markdown';

export type PageInfo = {
  path: string;
  title: string;
  description: string;
  section: string;
  lang: string;
  date?: string;
  updated?: string;
  order?: number;
  words?: number;
  file?: string;
};

type Frontmatter = Omit<PageInfo, 'path' | 'section' | 'words' | 'file'>;
const markdown = import.meta.glob<string>('../pages/{docs,news,it/docs,es/docs}/**/*.md', { eager: true, query: '?raw', import: 'default' });

export const pages: PageInfo[] = [
  { path: '/', title: 'A Windows your apps recognize.', description: 'Install and run Windows applications on Linux with their own installers. No Windows virtual machine. Compatibility is still in development.', section: 'Raven', lang: 'en' },
  { path: '/docs/reference/api/', title: 'API reference', description: `The libraries a Windows program can import from Raven, their functions, which ones Raven answers and the tests that call them.`, section: 'Documentation', lang: 'en', updated: reference.date },
  ...reference.libraries.map(library => ({
    path: apiPath(library.name),
    title: library.name,
    description: `The ${library.exports.length} functions ${library.name} exports in Raven, which of them it answers, and the tests that call them.`,
    section: 'Documentation',
    lang: 'en',
    updated: reference.date,
  })),
  { path: '/docs/', title: 'Raven documentation', description: 'Run, port and understand Windows applications on Linux with Raven.', section: 'Documentation', lang: 'en' },
  { path: '/news/', title: 'News', description: 'Development notes and announcements from the Raven project.', section: 'News', lang: 'en' },
  { path: '/sponsor/', title: 'Sponsor', description: 'Help fund Raven development, application testing, and documentation.', section: 'Sponsor', lang: 'en' },
  ...Object.entries(markdown).map(([file, source]) => {
    const { frontmatter, content } = parseFrontmatter(source) as { frontmatter: Frontmatter; content: string };
    return {
      ...frontmatter,
      words: content.split(/\s+/).filter(Boolean).length,
      file: file.replace('../pages/', ''),
      path: `/${file.replace('../pages/', '').replace(/(?:\/index)?\.md$/, '')}/`,
      section: file.includes('/docs/') ? 'Documentation' : 'News',
      lang: frontmatter.lang ?? (file.startsWith('../pages/it/') ? 'it' : file.startsWith('../pages/es/') ? 'es' : 'en'),
    };
  }),
];

export const pagePath = (path: string) => path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`;
export const coverSlug = (path: string) => path === '/' ? 'home' : path.replace(/^\/|\/$/g, '');
export const coverPath = (path: string) => `/covers/${coverSlug(path)}.png`;
export const escapeXml = (value: string) => value.replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]!);
