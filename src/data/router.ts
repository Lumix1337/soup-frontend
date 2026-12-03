export type Route =
  | { kind: 'home' }
  | { kind: 'project'; id: string };

const PROJECT_ROUTE_RE = /^#?\/projects\/([^/?#]+)\/?$/;

export function parseHashRoute(hash: string): Route {
  const cleaned = hash.trim();
  const match = PROJECT_ROUTE_RE.exec(cleaned);
  if (match && match[1]) {
    try {
      const decoded = decodeURIComponent(match[1]);
      if (decoded.length > 0) {
        return { kind: 'project', id: decoded };
      }
    } catch {
      return { kind: 'project', id: match[1] };
    }
  }
  return { kind: 'home' };
}

export function projectHref(id: string): string {
  return `#/projects/${encodeURIComponent(id)}`;
}

export function homeHref(): string {
  return '#/';
}
