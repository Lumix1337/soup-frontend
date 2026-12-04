import { describe, it, expect } from 'vitest';
import realSite from '../../public/site.json';
import stressSite from '../../fixtures/site.stress.json';
import {
  detectLinkBrand,
  normalizeSiteData,
  sanitizeHref,
  sanitizeImageSrc,
  splitParagraphs,
} from './normalize';

const siteUrl = new URL('https://example.com/catalog/site.json');

describe('sanitizeHref', () => {
  it('allows http, https, and mailto URLs', () => {
    expect(sanitizeHref('https://trysoup.dev/docs')).toBe('https://trysoup.dev/docs');
    expect(sanitizeHref('http://example.com/path?a=1')).toBe('http://example.com/path?a=1');
    expect(sanitizeHref('mailto:team@trysoup.dev')).toBe('mailto:team@trysoup.dev');
  });

  it('rejects javascript, data, vbscript, and relative paths', () => {
    expect(sanitizeHref("javascript:document.title='XSS'")).toBeNull();
    expect(sanitizeHref('  JAVASCRIPT:alert(1)  ')).toBeNull();
    expect(sanitizeHref('\u0000javascript:alert(1)')).toBeNull();
    expect(sanitizeHref('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeHref('vbscript:msgbox(1)')).toBeNull();
    expect(sanitizeHref('/relative/path')).toBeNull();
    expect(sanitizeHref('')).toBeNull();
    expect(sanitizeHref(null)).toBeNull();
  });
});

describe('sanitizeImageSrc', () => {
  it('resolves relative paths against site.json and accepts same-origin URLs', () => {
    expect(sanitizeImageSrc('images/soup-wall-mark.svg', siteUrl)).toBe('https://example.com/catalog/images/soup-wall-mark.svg');
    expect(sanitizeImageSrc('./images/logo.png', siteUrl)).toBe('https://example.com/catalog/images/logo.png');
    expect(sanitizeImageSrc('/images/logo.png', siteUrl)).toBe('https://example.com/images/logo.png');
    expect(sanitizeImageSrc('https://example.com/pic.png', siteUrl)).toBe('https://example.com/pic.png');
  });

  it('rejects images from other origins, unsafe schemes, and blank values', () => {
    expect(sanitizeImageSrc('https://cdn.example.com/pic.png', siteUrl)).toBeNull();
    expect(sanitizeImageSrc('http://example.com/pic.png', siteUrl)).toBeNull();
    expect(sanitizeImageSrc('//cdn.example.com/pic.png', siteUrl)).toBeNull();
    expect(sanitizeImageSrc(String.raw`/\cdn.example.com/pic.png`, siteUrl)).toBeNull();
    expect(sanitizeImageSrc('javascript:alert(1)', siteUrl)).toBeNull();
    expect(sanitizeImageSrc('data:image/png,abc', siteUrl)).toBeNull();
    expect(sanitizeImageSrc('   ', siteUrl)).toBeNull();
    expect(sanitizeImageSrc(null, siteUrl)).toBeNull();
  });
});

describe('splitParagraphs', () => {
  it('splits paragraphs on blank lines and drops empty chunks', () => {
    expect(splitParagraphs('First.\n\nSecond.\n\n\nThird.')).toEqual([
      'First.',
      'Second.',
      'Third.',
    ]);
    expect(splitParagraphs('Line 1\r\n\r\nLine 2')).toEqual(['Line 1', 'Line 2']);
    expect(splitParagraphs('   ')).toEqual([]);
    expect(splitParagraphs(null)).toEqual([]);
  });
});

describe('normalizeSiteData with real site.json', () => {
  it('normalizes company, projects, and parent-child links accurately', () => {
    const data = normalizeSiteData(realSite, siteUrl);

    expect(data.company.name).toBe('Soup');
    expect(data.company.aboutParagraphs).toHaveLength(2);
    expect(data.company.email).toBe('team@trysoup.dev');
    expect(data.company.emailHref).toBe('mailto:team@trysoup.dev');
    expect(data.company.links).toHaveLength(6);
    expect(data.projects).toHaveLength(4);

    const soupCli = data.projectsById.get('soup-cli');
    const layerStreaming = data.projectsById.get('layer-streaming');
    expect(soupCli).toBeDefined();
    expect(layerStreaming).toBeDefined();
    expect(soupCli?.childrenRefs.map((c) => c.id)).toEqual(['layer-streaming']);
    expect(layerStreaming?.parentRef?.id).toBe('soup-cli');
    expect(layerStreaming?.parentRef?.name).toBe('Soup CLI');

    const soupWall = data.projectsById.get('soup-wall');
    expect(soupWall?.image).toBe('https://example.com/catalog/images/soup-wall-mark.svg');
  });
});

describe('normalizeSiteData with site.stress.json', () => {
  it('handles XSS payloads, orphan parents, unknown statuses, nulls, and i18n cleanly', () => {
    const data = normalizeSiteData(stressSite, siteUrl);

    expect(data.company.name).toBe('Acme Labs');
    expect(data.projects).toHaveLength(18);

    // HTML stays raw plain text, javascript: link is neutralized (href: null, label preserved)
    const htmlProject = data.projectsById.get('acme-html');
    expect(htmlProject?.name).toBe('<b>Not bold</b> & <i>not italic</i>');
    expect(htmlProject?.tagline).toBe('<img src=x onerror="document.title=\'XSS\'">');
    expect(htmlProject?.links).toHaveLength(1);
    expect(htmlProject?.links[0]?.isSafe).toBe(false);
    expect(htmlProject?.links[0]?.href).toBeNull();
    expect(htmlProject?.links[0]?.label).toBe('javascript link');

    // Orphan parent preserves parentId as plain text without a broken reference
    const orphan = data.projectsById.get('acme-orphan');
    expect(orphan?.parentId).toBe('no-such-project');
    expect(orphan?.parentRef).toBeNull();

    // Valid child resolves parent reference and attaches back to parent
    const child = data.projectsById.get('acme-child');
    const acme01 = data.projectsById.get('acme-01');
    expect(child?.parentRef?.id).toBe('acme-01');
    expect(acme01?.childrenRefs.map((c) => c.id)).toContain('acme-child');

    // Unknown status is preserved as given
    const unknownStatus = data.projectsById.get('acme-status');
    expect(unknownStatus?.status.isKnown).toBe(false);
    expect(unknownStatus?.status.label).toBe('sunset_2027');

    // Nulls and bare projects produce null/empty arrays without string "null" or "undefined"
    const nullsProject = data.projectsById.get('acme-nulls');
    expect(nullsProject?.tagline).toBeNull();
    expect(nullsProject?.summary).toBeNull();
    expect(nullsProject?.tags).toEqual([]);
    expect(nullsProject?.links).toEqual([]);
    expect(nullsProject?.highlights).toEqual([]);
    expect(nullsProject?.features).toEqual([]);

    const bareProject = data.projectsById.get('acme-bare');
    expect(bareProject?.summary).toBeNull();
    expect(bareProject?.tags).toEqual([]);

    // Non-Latin scripts preserved intact
    const i18nProject = data.projectsById.get('acme-i18n');
    expect(i18nProject?.name).toContain('Қазақша');
    expect(i18nProject?.name).toContain('العربية');
    expect(i18nProject?.name).toContain('日本語');
  });

  it('deduplicates repeated tags and ignores unknown link kinds as plain links', () => {
    const data = normalizeSiteData({
      schema: 1,
      company: { name: 'Test Co' },
      projects: [
        {
          id: 'p1',
          name: 'Proj',
          status: 'released',
          tags: ['AI', 'AI', '  Local ', 'Local', ''],
          links: [
            { kind: 'custom_kind', label: 'Portal', url: 'https://example.com' },
          ],
          unknown_extra_field: 'ignored',
        },
      ],
    }, siteUrl);

    const p1 = data.projectsById.get('p1');
    expect(p1?.tags).toEqual(['AI', 'Local']);
    expect(p1?.links[0]?.kind).toBe('plain');
    expect(p1?.links[0]?.href).toBe('https://example.com/');
  });

  it('detects recognizable social and platform brands from safe URLs and labels', () => {
    const data = normalizeSiteData(realSite, siteUrl);
    expect(data.company.links.map((l) => [l.label, l.brand])).toEqual([
      ['GitHub', 'github'],
      ['Discord', 'discord'],
      ['Telegram', 'telegram'],
      ['YouTube', 'youtube'],
      ['LinkedIn', 'linkedin'],
      ['X', 'x'],
    ]);

    expect(detectLinkBrand('https://www.instagram.com/example', 'Instagram', 'social')).toBe('instagram');
    expect(detectLinkBrand('https://www.linkedin.com/company/demo', 'Company', 'social')).toBe('linkedin');
    expect(detectLinkBrand('https://www.producthunt.com/products/demo', 'Launch', 'social')).toBe('producthunt');
    expect(detectLinkBrand('https://pypi.org/project/demo/', 'PyPI', 'download')).toBe('package');
    expect(detectLinkBrand('mailto:hello@example.com', 'Email', 'plain')).toBe('email');
    // Lookalike domains must NOT falsely match brand rules
    expect(detectLinkBrand('https://not-instagram.example.com/', 'Website', 'site')).toBeNull();
    // Label/kind fallback works when link is inert
    expect(detectLinkBrand(null, 'Instagram', 'social')).toBe('instagram');
  });
});
