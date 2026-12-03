import type { FilterState, NormalizedProject, StatusCount } from './types';

export function sortProjects(projects: readonly NormalizedProject[]): NormalizedProject[] {
  return [...projects].sort((a, b) => {
    if (a.status.sortRank !== b.status.sortRank) {
      return a.status.sortRank - b.status.sortRank;
    }
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    if (a.updated && b.updated && a.updated !== b.updated) {
      return b.updated.localeCompare(a.updated);
    }
    if (a.updated && !b.updated) return -1;
    if (!a.updated && b.updated) return 1;
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });
}

export function computeStatusCounts(projects: readonly NormalizedProject[]): StatusCount[] {
  const buckets = new Map<string, StatusCount>();

  for (const project of projects) {
    const existing = buckets.get(project.status.raw);
    if (existing) {
      existing.count += 1;
    } else {
      buckets.set(project.status.raw, {
        raw: project.status.raw,
        label: project.status.label,
        availability: project.status.availability,
        tone: project.status.tone,
        sortRank: project.status.sortRank,
        count: 1,
      });
    }
  }

  return [...buckets.values()].sort((a, b) => {
    if (a.sortRank !== b.sortRank) return a.sortRank - b.sortRank;
    return a.label.localeCompare(b.label, undefined, { sensitivity: 'base' });
  });
}

export interface CatalogFacets {
  categories: string[];
  tags: string[];
}

export function extractFacets(projects: readonly NormalizedProject[]): CatalogFacets {
  const categorySet = new Set<string>();
  const tagSet = new Set<string>();

  for (const project of projects) {
    if (project.category) categorySet.add(project.category);
    for (const tag of project.tags) {
      tagSet.add(tag);
    }
  }

  const collator = (a: string, b: string) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' });

  return {
    categories: [...categorySet].sort(collator),
    tags: [...tagSet].sort(collator),
  };
}

export function filterProjects(
  projects: readonly NormalizedProject[],
  filters: FilterState
): NormalizedProject[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return projects.filter((project) => {
    if (filters.status && project.status.raw !== filters.status) {
      return false;
    }
    if (filters.category && project.category !== filters.category) {
      return false;
    }
    if (filters.tag && !project.tags.includes(filters.tag)) {
      return false;
    }

    if (normalizedQuery) {
      const searchableParts = [
        project.name,
        project.id,
        project.tagline,
        project.summary,
        project.audience,
        project.status.label,
        project.status.raw,
        project.statusNote,
        project.category,
        project.license,
        ...project.tags,
      ];
      const matches = searchableParts.some(
        (part) => part && part.toLowerCase().includes(normalizedQuery)
      );
      if (!matches) return false;
    }

    return true;
  });
}

export function hasActiveFilters(filters: FilterState): boolean {
  return Boolean(
    filters.query.trim() || filters.status || filters.category || filters.tag
  );
}
