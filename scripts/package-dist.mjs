import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = resolve(ROOT, 'dist');
const ZIP_PATH = resolve(ROOT, 'dist.zip');

const MAX_DIST_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_FIRST_LOAD_BYTES = 1500 * 1024; // 1500 KB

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

if (!existsSync(join(DIST_DIR, 'index.html'))) {
  console.error('Error: dist/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

const files = walkFiles(DIST_DIR);
const totalBytes = files.reduce((sum, file) => sum + statSync(file).size, 0);

// Estimate uncompressed first load on home page excluding data images (images/*):
// HTML + JS + CSS + critical Latin woff2 fonts + site.json
const firstLoadFiles = files.filter((file) => {
  const rel = relative(DIST_DIR, file);
  if (rel.startsWith('images/')) return false;
  if (rel.endsWith('.woff2')) {
    return rel.includes('latin-wght');
  }
  return true;
});
const firstLoadBytes = firstLoadFiles.reduce(
  (sum, file) => sum + statSync(file).size,
  0
);

if (totalBytes > MAX_DIST_BYTES) {
  console.error(
    `Error: dist/ is ${(totalBytes / (1024 * 1024)).toFixed(2)} MB (limit: 15 MB).`
  );
  process.exit(1);
}

if (firstLoadBytes > MAX_FIRST_LOAD_BYTES) {
  console.error(
    `Error: uncompressed first load is ${(firstLoadBytes / 1024).toFixed(1)} KB (limit: 1500 KB).`
  );
  process.exit(1);
}

if (existsSync(ZIP_PATH)) {
  rmSync(ZIP_PATH);
}

// Create dist.zip with index.html directly at the root of the archive (no parent folder)
execFileSync('zip', ['-r', '-q', ZIP_PATH, '.'], { cwd: DIST_DIR });

const zipSize = statSync(ZIP_PATH).size;
console.log(`Created dist.zip (${(zipSize / 1024).toFixed(1)} KB)`);
console.log(
  `dist/ total: ${(totalBytes / 1024).toFixed(1)} KB / 15360 KB limit`
);
console.log(
  `Uncompressed home first load (excl. data images): ${(firstLoadBytes / 1024).toFixed(1)} KB / 1500 KB limit`
);
