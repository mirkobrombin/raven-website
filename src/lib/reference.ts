import data from '../data/reference.json';

// The API reference, generated from a Raven commit by scripts/sync-reference.mjs.
export type ApiExport = { name: string; answered?: boolean; data?: boolean; tests?: string[] };
export type ApiLibrary = { name: string; kind: 'system' | 'raven'; sources: string[]; exports: ApiExport[] };
export const reference = data as { commit: string; date: string; libraries: ApiLibrary[] };

export const apiPath = (name: string) => `/docs/reference/api/${name.replace(/\.dll$/i, '').toLowerCase()}/`;
export const sourceLink = (path: string) => `https://github.com/mirkobrombin/raven/blob/${reference.commit}/${path}`;
