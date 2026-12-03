export type ColorSchemePreference = 'light' | 'dark' | 'system';
export type ResolvedColorScheme = 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

function getSystemScheme(): ResolvedColorScheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function readStoredScheme(): 'light' | 'dark' | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function getResolvedScheme(stored: 'light' | 'dark' | null): ResolvedColorScheme {
  return stored ?? getSystemScheme();
}

export function applyColorSchemeToDocument(stored: 'light' | 'dark' | null): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = stored ?? 'light dark';
  if (meta) {
    meta.content = content;
  }
}

/**
 * Two-state toggle following modern-web-guidance `dark-mode-toggle`:
 * - Target scheme = opposite of the currently rendered scheme.
 * - If target matches system preference, clear stored override so the site follows system again.
 * - If target differs from system preference, persist the literal override.
 */
export function toggleColorScheme(): 'light' | 'dark' | null {
  const system = getSystemScheme();
  const currentStored = readStoredScheme();
  const currentRendered = getResolvedScheme(currentStored);
  const target: ResolvedColorScheme = currentRendered === 'dark' ? 'light' : 'dark';

  const nextStored: 'light' | 'dark' | null = target === system ? null : target;

  try {
    if (nextStored === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, nextStored);
    }
  } catch {
    // Still apply theme even when storage is blocked.
  }

  applyColorSchemeToDocument(nextStored);
  return nextStored;
}

export function subscribeColorSchemeChanges(
  onChange: (stored: 'light' | 'dark' | null, resolved: ResolvedColorScheme) => void
): () => void {
  const media = window.matchMedia?.('(prefers-color-scheme: dark)');

  const handleMediaChange = () => {
    // Do NOT delete stored overrides retroactively when OS theme changes.
    const stored = readStoredScheme();
    applyColorSchemeToDocument(stored);
    onChange(stored, getResolvedScheme(stored));
  };

  const handleStorageChange = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    const stored = readStoredScheme();
    applyColorSchemeToDocument(stored);
    onChange(stored, getResolvedScheme(stored));
  };

  media?.addEventListener('change', handleMediaChange);
  window.addEventListener('storage', handleStorageChange);

  return () => {
    media?.removeEventListener('change', handleMediaChange);
    window.removeEventListener('storage', handleStorageChange);
  };
}
