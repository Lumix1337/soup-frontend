import { describe, it, expect } from 'vitest';
import realSite from '../../public/site.json';
import stressSite from '../../fixtures/site.stress.json';
import { normalizeSiteData } from './normalize';
import {
  sortProjects,
  computeStatusCounts,
  extractFacets,
  filterProjects,
} from './catalog';

const siteUrl = new URL('http://127.0.0.1:8000/site.json');

describe('sortProjects', () => {
  it('orders released first, then beta, in_development, custom, archived, with featured boosted within each status', () => {
    const data = normalizeSiteData({
      schema: 1,
      company: { name: 'Order Co' },
      projects: [
        { id: 'arch', name: 'Archived Tool', status: 'archived', featured: true },
        { id: 'dev', name: 'Dev Tool', status: 'in_development', featured: true },
        { id: 'beta-1', name: 'Beta Plain', status: 'beta', featured: false },
        { id: 'beta-2', name: 'Beta Featured', status: 'beta', featured: true },
        { id: 'custom', name: 'Custom Tool', status: 'preview_2027' },
        { id: 'rel-plain', name: 'Released Plain', status: 'released', featured: false },
        { id: 'rel-feat', name: 'Released Featured', status: 'released', featured: true },
      ],
    }, siteUrl);

    const sorted = sortProjects(data.projects);
    expect(sorted.map((p) => p.id)).toEqual([
      'rel-feat',
      'rel-plain',
      'beta-2',
      'beta-1',
      'dev',
      'custom',
      'arch',
    ]);
  });
});

describe('computeStatusCounts', () => {
  it('tallies known and custom statuses in readiness order', () => {
    const data = normalizeSiteData(stressSite, siteUrl);
    const counts = computeStatusCounts(data.projects);

    const total = counts.reduce((sum, item) => sum + item.count, 0);
    expect(total).toBe(18);
    expect(counts[0]?.raw).toBe('released');
    expect(counts.some((c) => c.raw === 'sunset_2027' && c.count === 1)).toBe(true);
  });
});

describe('extractFacets and filterProjects', () => {
  it('extracts sorted unique categories and tags', () => {
    const data = normalizeSiteData(realSite, siteUrl);
    const facets = extractFacets(data.projects);

    expect(facets.categories).toEqual(['Desktop app', 'Developer tool', 'Research', 'Security']);
    expect(facets.tags).toContain('Fine-tuning');
    expect(facets.tags).toContain('Security');
  });

  it('filters by query, status, category, and tag across 40 projects', () => {
    const manyProjects = Array.from({ length: 40 }, (_, index) => ({
      id: `proj-${index + 1}`,
      name: `Project ${index + 1}`,
      tagline: index === 25 ? 'Unique Nebula Engine' : `Tagline ${index + 1}`,
      summary: `Summary for project ${index + 1}`,
      audience: index % 2 === 0 ? 'Product teams' : 'Researchers',
      status: index % 4 === 0 ? 'released' : index % 4 === 1 ? 'beta' : index % 4 === 2 ? 'in_development' : 'archived',
      category: index % 3 === 0 ? 'Security' : 'Research',
      tags: index % 5 === 0 ? ['Agents', 'Local'] : ['Training'],
    }));

    const data = normalizeSiteData({
      schema: 1,
      company: { name: 'Forty Inc' },
      projects: manyProjects,
    }, siteUrl);

    const all = filterProjects(data.projects, { query: '', status: '', category: '', tag: '' });
    expect(all).toHaveLength(40);

    const byQuery = filterProjects(data.projects, { query: 'nebula', status: '', category: '', tag: '' });
    expect(byQuery.map((p) => p.id)).toEqual(['proj-26']);

    const byCombo = filterProjects(data.projects, {
      query: '',
      status: 'released',
      category: 'Security',
      tag: 'Agents',
    });
    expect(byCombo.length).toBeGreaterThan(0);
    expect(
      byCombo.every(
        (p) =>
          p.status.raw === 'released' &&
          p.category === 'Security' &&
          p.tags.includes('Agents')
      )
    ).toBe(true);
  });
});
