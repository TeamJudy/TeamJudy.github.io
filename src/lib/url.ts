const BASE = import.meta.env.BASE_URL || '/';
const B = BASE.endsWith('/') ? BASE : BASE + '/';
/** Внутренняя ссылка с учётом base path GitHub Pages. */
export function u(path = '/'): string {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  return B + path.replace(/^\//, '');
}
export const isExternal = (href: string) => /^https?:/.test(href);
