import { useEffect, useState } from 'preact/hooks';
import {
  applyColorSchemeToDocument,
  getResolvedScheme,
  readStoredScheme,
  subscribeColorSchemeChanges,
  toggleColorScheme,
  type ResolvedColorScheme,
} from '../data/theme';
import { MoonIcon, SunIcon } from './Icons';

export function ThemeToggle() {
  const [resolved, setResolved] = useState<ResolvedColorScheme>(() =>
    getResolvedScheme(readStoredScheme())
  );

  useEffect(() => {
    const stored = readStoredScheme();
    applyColorSchemeToDocument(stored);
    setResolved(getResolvedScheme(stored));

    return subscribeColorSchemeChanges((_nextStored, nextResolved) => {
      setResolved(nextResolved);
    });
  }, []);

  const handleToggle = () => {
    const nextStored = toggleColorScheme();
    setResolved(getResolvedScheme(nextStored));
  };

  const isDark = resolved === 'dark';
  const actionLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      class="theme-toggle"
      onClick={handleToggle}
      aria-label={actionLabel}
    >
      {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
      <span class="theme-toggle__label">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
}
