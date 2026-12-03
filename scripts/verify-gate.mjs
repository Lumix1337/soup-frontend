import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';

const ROOT = process.cwd();
const ZIP_PATH = resolve(ROOT, 'dist.zip');

const MAX_DIST_BYTES = 15 * 1024 * 1024;
const MAX_FIRST_LOAD_BYTES = 1500 * 1024;

// Strings from public site.json that must NEVER be baked into build code
const FORBIDDEN_HARDCODED_STRINGS = [
  'Soup CLI',
  'Layer streaming',
  'Soup Zero',
  'Soup Wall',
  'MePlay',
  'team@trysoup.dev',
  'Astana, Kazakhstan',
  'MakazhanAlpamys',
];

function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`PASS: ${message}`);
}

assert(existsSync(ZIP_PATH), 'dist.zip exists (run "npm run package" first)');

const tempDir = mkdtempSync(join(tmpdir(), 'soup-gate-'));

try {
  execFileSync('unzip', ['-q', ZIP_PATH, '-d', tempDir]);

  // Gate #1: index.html at root of unpacked dist.zip
  const indexPath = join(tempDir, 'index.html');
  assert(
    existsSync(indexPath),
    'Gate #1: dist.zip unpacks with index.html directly at its root'
  );
  assert(
    existsSync(join(tempDir, 'site.json')),
    'site.json sits next to index.html'
  );

  const files = walkFiles(tempDir);
  const totalBytes = files.reduce((sum, f) => sum + statSync(f).size, 0);
  const firstLoadBytes = files
    .filter((f) => {
      const rel = relative(tempDir, f);
      if (rel.startsWith('images/')) return false;
      if (rel.endsWith('.woff2')) return rel.includes('latin-wght');
      return true;
    })
    .reduce((sum, f) => sum + statSync(f).size, 0);

  // Gate #8: size limits
  assert(
    totalBytes <= MAX_DIST_BYTES,
    `Gate #8: total unpacked size ${(totalBytes / 1024).toFixed(1)} KB <= 15 MB`
  );
  assert(
    firstLoadBytes <= MAX_FIRST_LOAD_BYTES,
    `Gate #8: uncompressed first load ${(firstLoadBytes / 1024).toFixed(1)} KB <= 1500 KB`
  );

  // Gate #2 & #5: no hardcoded Soup content and no external asset requests in HTML/JS/CSS
  const codeFiles = files.filter((f) => /\.(html|js|css)$/.test(f));
  for (const file of codeFiles) {
    const content = readFileSync(file, 'utf-8');
    const rel = relative(tempDir, file);

    for (const forbidden of FORBIDDEN_HARDCODED_STRINGS) {
      assert(
        !content.includes(forbidden),
        `Gate #2: ${rel} does not hardcode "${forbidden}"`
      );
    }

    // Check for unexpected http(s) URLs in build files (allow SVG xmlns namespace only)
    const urls = content.match(/https?:\/\/[^\s"'`)>]+/g) ?? [];
    const externalUrls = urls.filter(
      (url) => !url.startsWith('http://www.w3.org/')
    );
    assert(
      externalUrls.length === 0,
      `Gate #5: ${rel} contains zero external URLs (${externalUrls.join(', ') || 'clean'})`
    );
  }

  // Gate #4: verify all relative asset references in index.html exist
  const html = readFileSync(indexPath, 'utf-8');
  const assetRefs = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(
    (m) => m[1]
  );
  assert(assetRefs.length > 0, 'index.html uses relative ./ asset paths');
  for (const ref of assetRefs) {
    const resolvedAsset = resolve(tempDir, ref);
    assert(
      existsSync(resolvedAsset),
      `Gate #4: referenced build asset exists (${ref})`
    );
  }

  console.log('\nAll static gate checks passed!');
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
