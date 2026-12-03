export type KnownStatus = 'released' | 'beta' | 'in_development' | 'archived';

export type StatusTone = 'released' | 'beta' | 'development' | 'archived' | 'custom';

export interface StatusMeta {
  raw: string;
  isKnown: boolean;
  label: string;
  availability: string;
  tone: StatusTone;
  sortRank: number;
}

export type KnownLinkKind =
  | 'site'
  | 'docs'
  | 'github'
  | 'download'
  | 'paper'
  | 'video'
  | 'community'
  | 'social';

export type LinkBrand =
  | 'github'
  | 'gitlab'
  | 'linkedin'
  | 'instagram'
  | 'x'
  | 'youtube'
  | 'discord'
  | 'telegram'
  | 'producthunt'
  | 'package'
  | 'reddit'
  | 'facebook'
  | 'tiktok'
  | 'threads'
  | 'bluesky'
  | 'slack'
  | 'whatsapp'
  | 'email';

export interface NormalizedLink {
  kind: KnownLinkKind | 'plain';
  brand: LinkBrand | null;
  rawKind: string | null;
  label: string;
  href: string | null;
  isSafe: boolean;
}

export interface NormalizedHighlight {
  value: string;
  label: string;
}

export interface NormalizedFeature {
  title: string;
  text: string;
}

export interface NormalizedCompany {
  name: string;
  tagline: string | null;
  aboutParagraphs: string[];
  email: string | null;
  emailHref: string | null;
  links: NormalizedLink[];
}

export interface ProjectReference {
  id: string;
  name: string;
  status: StatusMeta;
  tagline: string | null;
}

export interface NormalizedProject {
  id: string;
  name: string;
  tagline: string | null;
  summary: string | null;
  descriptionParagraphs: string[];
  audience: string | null;
  status: StatusMeta;
  statusNote: string | null;
  category: string | null;
  tags: string[];
  license: string | null;
  install: string | null;
  links: NormalizedLink[];
  highlights: NormalizedHighlight[];
  features: NormalizedFeature[];
  image: string | null;
  parentId: string | null;
  parentRef: ProjectReference | null;
  childrenRefs: ProjectReference[];
  featured: boolean;
  updated: string | null;
}

export interface NormalizedSiteData {
  schema: number;
  company: NormalizedCompany;
  projects: NormalizedProject[];
  projectsById: Map<string, NormalizedProject>;
}

export interface FilterState {
  query: string;
  status: string; // '' means all
  category: string; // '' means all
  tag: string; // '' means all
}

export interface StatusCount {
  raw: string;
  label: string;
  availability: string;
  tone: StatusTone;
  sortRank: number;
  count: number;
}
