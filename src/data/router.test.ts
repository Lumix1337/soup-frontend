import { describe, it, expect } from 'vitest';
import { parseHashRoute, projectHref, homeHref } from './router';

describe('hash router', () => {
  it('parses home routes from empty, root, or unrecognized hashes', () => {
    expect(parseHashRoute('')).toEqual({ kind: 'home' });
    expect(parseHashRoute('#')).toEqual({ kind: 'home' });
    expect(parseHashRoute('#/')).toEqual({ kind: 'home' });
    expect(parseHashRoute('#/unknown/path')).toEqual({ kind: 'home' });
  });

  it('parses project routes with and without trailing slash', () => {
    expect(parseHashRoute('#/projects/soup-cli')).toEqual({
      kind: 'project',
      id: 'soup-cli',
    });
    expect(parseHashRoute('#/projects/layer-streaming/')).toEqual({
      kind: 'project',
      id: 'layer-streaming',
    });
    expect(parseHashRoute('/projects/acme-01')).toEqual({
      kind: 'project',
      id: 'acme-01',
    });
  });

  it('round-trips project href generation', () => {
    const href = projectHref('soup-wall');
    expect(href).toBe('#/projects/soup-wall');
    expect(parseHashRoute(href)).toEqual({ kind: 'project', id: 'soup-wall' });
    expect(homeHref()).toBe('#/');
  });
});
