import type {
  KnownLinkKind,
  KnownStatus,
  LinkBrand,
  NormalizedCompany,
  NormalizedFeature,
  NormalizedHighlight,
  NormalizedLink,
  NormalizedProject,
  NormalizedSiteData,
  ProjectReference,
  StatusMeta,
} from './types';

const KNOWN_STATUS_MAP: Record<KnownStatus, Omit<StatusMeta, 'raw' | 'isKnown'>> = {
  released: {
    label: 'Ready today',
    availability: 'Ready to use today',
    tone: 'released',
    sortRank: 0,
  },
  beta: {
    label: 'Beta · Early access',
    availability: 'Available to test (early version)',
    tone: 'beta',
    sortRank: 1,
  },
  in_development: {
    label: 'In development',
    availability: 'Being built — not ready yet',
    tone: 'development',
    sortRank: 2,
  },
  archived: {
    label: 'Archived',
    availability: 'No longer maintained',
    tone: 'archived',
    sortRank: 4,
  },
};

const KNOWN_LINK_KINDS = new Set<KnownLinkKind>([
  'site',
  'docs',
  'github',
  'download',
  'paper',
  'video',
  'community',
  'social',
]);

const ALLOWED_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const ALLOWED_IMAGE_PROTOCOLS = new Set(['http:', 'https:']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function cleanString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function splitParagraphs(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  return value
    .split(/\r?\n\s*\r?\n/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 0);
}

export function sanitizeHref(value: unknown): string | null {
  const raw = cleanString(value);
  if (!raw) return null;

  // Reject control characters that browsers might strip during URL parsing.
  const normalized = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!normalized) return null;

  try {
    const parsed = new URL(normalized);
    if (!ALLOWED_LINK_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

export function sanitizeEmailHref(email: string | null): string | null {
  if (!email) return null;
  if (/\s/.test(email) || !email.includes('@')) return null;
  return sanitizeHref(`mailto:${email}`);
}

export function sanitizeImageSrc(value: unknown): string | null {
  const raw = cleanString(value);
  if (!raw) return null;

  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned || cleaned.startsWith('//')) return null;

  // Explicit URL scheme (e.g. https:, http:, javascript:, data:)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned)) {
    try {
      const parsed = new URL(cleaned);
      if (!ALLOWED_IMAGE_PROTOCOLS.has(parsed.protocol)) {
        return null;
      }
      return parsed.href;
    } catch {
      return null;
    }
  }

  // Relative path to site.json (normalize leading "./" for consistent static resolution)
  if (cleaned.startsWith('./') || cleaned.startsWith('/')) {
    return cleaned;
  }
  return `./${cleaned}`;
}

export function normalizeStatus(value: unknown): StatusMeta {
  const raw = cleanString(value) ?? 'unknown';
  if (Object.prototype.hasOwnProperty.call(KNOWN_STATUS_MAP, raw)) {
    const meta = KNOWN_STATUS_MAP[raw as KnownStatus];
    return {
      raw,
      isKnown: true,
      ...meta,
    };
  }
  return {
    raw,
    isKnown: false,
    label: raw,
    availability: raw,
    tone: 'custom',
    sortRank: 3,
  };
}

const BRAND_HOST_RULES: ReadonlyArray<{
  domains: readonly string[];
  brand: LinkBrand;
}> = [
  { domains: ['github.com', 'gist.github.com'], brand: 'github' },
  { domains: ['gitlab.com'], brand: 'gitlab' },
  { domains: ['linkedin.com', 'lnkd.in'], brand: 'linkedin' },
  { domains: ['instagram.com', 'instagr.am'], brand: 'instagram' },
  { domains: ['x.com', 'twitter.com'], brand: 'x' },
  { domains: ['youtube.com', 'youtu.be'], brand: 'youtube' },
  { domains: ['discord.gg', 'discord.com', 'discordapp.com'], brand: 'discord' },
  { domains: ['t.me', 'telegram.me', 'telegram.org'], brand: 'telegram' },
  { domains: ['producthunt.com'], brand: 'producthunt' },
  { domains: ['pypi.org', 'npmjs.com', 'crates.io', 'hub.docker.com'], brand: 'package' },
  { domains: ['reddit.com', 'redd.it'], brand: 'reddit' },
  { domains: ['facebook.com', 'fb.com'], brand: 'facebook' },
  { domains: ['tiktok.com'], brand: 'tiktok' },
  { domains: ['threads.net', 'threads.com'], brand: 'threads' },
  { domains: ['bsky.app'], brand: 'bluesky' },
  { domains: ['slack.com'], brand: 'slack' },
  { domains: ['wa.me', 'whatsapp.com'], brand: 'whatsapp' },
];

const BRAND_LABEL_RULES: ReadonlyArray<{
  pattern: RegExp;
  brand: LinkBrand;
}> = [
  { pattern: /\bgithub\b/i, brand: 'github' },
  { pattern: /\bgitlab\b/i, brand: 'gitlab' },
  { pattern: /\blinkedin\b/i, brand: 'linkedin' },
  { pattern: /\binstagram\b/i, brand: 'instagram' },
  { pattern: /(?:^|\s)(?:x|twitter)(?:\s|$)/i, brand: 'x' },
  { pattern: /\byoutube\b/i, brand: 'youtube' },
  { pattern: /\bdiscord\b/i, brand: 'discord' },
  { pattern: /\btelegram\b/i, brand: 'telegram' },
  { pattern: /\bproduct\s*hunt\b/i, brand: 'producthunt' },
  { pattern: /\b(?:pypi|npm|crates)\b/i, brand: 'package' },
  { pattern: /\breddit\b/i, brand: 'reddit' },
  { pattern: /\bfacebook\b/i, brand: 'facebook' },
  { pattern: /\btiktok\b/i, brand: 'tiktok' },
  { pattern: /\bthreads\b/i, brand: 'threads' },
  { pattern: /\bbluesky\b/i, brand: 'bluesky' },
  { pattern: /\bslack\b/i, brand: 'slack' },
  { pattern: /\bwhatsapp\b/i, brand: 'whatsapp' },
];

function hostMatchesDomain(hostname: string, domain: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

export function detectLinkBrand(
  href: string | null,
  label: string | null,
  rawKind: string | null
): LinkBrand | null {
  if (href) {
    try {
      const parsed = new URL(href);
      if (parsed.protocol === 'mailto:') {
        return 'email';
      }
      const host = parsed.hostname.toLowerCase();
      for (const rule of BRAND_HOST_RULES) {
        if (rule.domains.some((domain) => hostMatchesDomain(host, domain))) {
          return rule.brand;
        }
      }
    } catch {
      // Ignore unparseable URLs
    }
  }

  for (const candidate of [rawKind, label]) {
    if (!candidate) continue;
    for (const rule of BRAND_LABEL_RULES) {
      if (rule.pattern.test(candidate)) {
        return rule.brand;
      }
    }
  }

  return null;
}

function normalizeLinkKind(value: unknown): KnownLinkKind | 'plain' {
  const kind = cleanString(value)?.toLowerCase();
  if (kind && KNOWN_LINK_KINDS.has(kind as KnownLinkKind)) {
    return kind as KnownLinkKind;
  }
  return 'plain';
}

function normalizeLinks(value: unknown): NormalizedLink[] {
  if (!Array.isArray(value)) return [];
  const result: NormalizedLink[] = [];

  for (const item of value) {
    if (!isRecord(item)) continue;
    const rawKind = cleanString(item.kind);
    const kind = normalizeLinkKind(rawKind);
    const href = sanitizeHref(item.url);
    const label = cleanString(item.label) ?? (href ?? null);

    // Preserve unsafe links as non-clickable plain text when a label exists
    // so data stays visible while javascript:/data: links can never execute.
    if (!label && !href) continue;

    result.push({
      kind,
      brand: detectLinkBrand(href, label, rawKind),
      rawKind,
      label: label ?? href ?? '',
      href,
      isSafe: href !== null,
    });
  }

  return result;
}

function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const item of value) {
    const tag = cleanString(item);
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
  }

  return tags;
}

function normalizeHighlights(value: unknown): NormalizedHighlight[] {
  if (!Array.isArray(value)) return [];
  const items: NormalizedHighlight[] = [];

  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const metricValue = cleanString(entry.value) ?? '';
    const metricLabel = cleanString(entry.label) ?? '';
    if (!metricValue && !metricLabel) continue;
    items.push({ value: metricValue, label: metricLabel });
  }

  return items;
}

function normalizeFeatures(value: unknown): NormalizedFeature[] {
  if (!Array.isArray(value)) return [];
  const items: NormalizedFeature[] = [];

  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const title = cleanString(entry.title) ?? '';
    const text = cleanString(entry.text) ?? '';
    if (!title && !text) continue;
    items.push({ title, text });
  }

  return items;
}

function normalizeCompany(raw: unknown): NormalizedCompany {
  const company = isRecord(raw) ? raw : {};
  const contact = isRecord(company.contact) ? company.contact : {};
  const email = cleanString(contact.email);

  return {
    name: cleanString(company.name) ?? 'Company',
    tagline: cleanString(company.tagline),
    aboutParagraphs: splitParagraphs(company.about),
    email,
    emailHref: sanitizeEmailHref(email),
    links: normalizeLinks(company.links),
  };
}

function normalizeProject(raw: unknown): NormalizedProject | null {
  if (!isRecord(raw)) return null;
  const id = cleanString(raw.id);
  const name = cleanString(raw.name);
  if (!id || !name) return null;

  return {
    id,
    name,
    tagline: cleanString(raw.tagline),
    summary: cleanString(raw.summary),
    descriptionParagraphs: splitParagraphs(raw.description),
    audience: cleanString(raw.audience),
    status: normalizeStatus(raw.status),
    statusNote: cleanString(raw.status_note),
    category: cleanString(raw.category),
    tags: normalizeTags(raw.tags),
    license: cleanString(raw.license),
    install: cleanString(raw.install),
    links: normalizeLinks(raw.links),
    highlights: normalizeHighlights(raw.highlights),
    features: normalizeFeatures(raw.features),
    image: sanitizeImageSrc(raw.image),
    parentId: cleanString(raw.parent),
    parentRef: null,
    childrenRefs: [],
    featured: raw.featured === true,
    updated: cleanString(raw.updated),
  };
}

function toReference(project: NormalizedProject): ProjectReference {
  return {
    id: project.id,
    name: project.name,
    status: project.status,
    tagline: project.tagline,
  };
}

export function normalizeSiteData(raw: unknown): NormalizedSiteData {
  if (!isRecord(raw)) {
    throw new Error('Invalid site.json: expected a JSON object at the root.');
  }

  const schema = typeof raw.schema === 'number' ? raw.schema : 1;
  const company = normalizeCompany(raw.company);
  const rawProjects = Array.isArray(raw.projects) ? raw.projects : [];

  const projects: NormalizedProject[] = [];
  const projectsById = new Map<string, NormalizedProject>();

  for (const item of rawProjects) {
    const project = normalizeProject(item);
    if (!project) continue;
    if (projectsById.has(project.id)) continue;
    projects.push(project);
    projectsById.set(project.id, project);
  }

  // Resolve parent <-> children links only when the parent project exists
  // and does not create a trivial self-reference.
  for (const project of projects) {
    if (!project.parentId || project.parentId === project.id) continue;
    const parent = projectsById.get(project.parentId);
    if (parent) {
      project.parentRef = toReference(parent);
      parent.childrenRefs.push(toReference(project));
    }
  }

  return {
    schema,
    company,
    projects,
    projectsById,
  };
}
