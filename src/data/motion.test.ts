import { afterEach, describe, expect, it } from 'vitest';
import {
  attachCursorSpotlight,
  clamp,
  computeScrollProgress,
  lerp,
  resolveActiveSection,
  splitWordmarkTokens,
  type SectionMeasurement,
} from './motion';

function createFakeElement(width = 400, height = 200) {
  const attrs = new Map<string, string>();
  const vars = new Map<string, string>();
  const listeners = new Map<string, Set<(e: unknown) => void>>();

  const el = {
    getBoundingClientRect: () => ({ left: 100, top: 50, width, height }),
    setAttribute: (k: string, v: string) => attrs.set(k, v),
    getAttribute: (k: string) => attrs.get(k) ?? null,
    removeAttribute: (k: string) => attrs.delete(k),
    style: {
      setProperty: (k: string, v: string) => vars.set(k, v),
      getPropertyValue: (k: string) => vars.get(k) ?? '',
      removeProperty: (k: string) => vars.delete(k),
    },
    addEventListener: (type: string, fn: (e: unknown) => void) => {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(fn);
    },
    removeEventListener: (type: string, fn: (e: unknown) => void) => {
      listeners.get(type)?.delete(fn);
    },
    dispatch: (type: string, event: unknown) => {
      for (const fn of listeners.get(type) ?? []) {
        fn(event);
      }
    },
  };

  return { el: el as unknown as HTMLElement, dispatch: el.dispatch, attrs, vars };
}

describe('motion utilities', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    if (originalWindow === undefined) {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete (globalThis as Record<string, unknown>).window;
    } else {
      globalThis.window = originalWindow;
    }
  });

  it('clamps values safely including NaN', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(14, 0, 10)).toBe(10);
    expect(clamp(Number.NaN, 2, 10)).toBe(2);
  });

  it('interpolates smoothly with lerp', () => {
    expect(lerp(0, 100, 0.25)).toBe(25);
    expect(lerp(50, 50, 0.16)).toBe(50);
  });

  it('computes scroll progress between 0 and 1', () => {
    expect(computeScrollProgress(0, 2000, 800)).toBe(0);
    expect(computeScrollProgress(600, 2000, 800)).toBe(0.5);
    expect(computeScrollProgress(1200, 2000, 800)).toBe(1);
    expect(computeScrollProgress(1400, 2000, 800)).toBe(1);
    expect(computeScrollProgress(0, 800, 800)).toBe(0);
  });

  it('resolves active scrollspy section from top through bottom', () => {
    const atTop: SectionMeasurement[] = [
      { id: 'index', top: 0 },
      { id: 'overview', top: 720 },
      { id: 'projects', top: 1500 },
      { id: 'links', top: 2800 },
    ];
    expect(resolveActiveSection(atTop, 0, 900, 3300)).toBe('index');

    const atOverview: SectionMeasurement[] = [
      { id: 'index', top: -700 },
      { id: 'overview', top: 20 },
      { id: 'projects', top: 800 },
      { id: 'links', top: 2100 },
    ];
    expect(resolveActiveSection(atOverview, 700, 900, 3300)).toBe('overview');

    const atProjects: SectionMeasurement[] = [
      { id: 'index', top: -1550 },
      { id: 'overview', top: -830 },
      { id: 'projects', top: -50 },
      { id: 'links', top: 1250 },
    ];
    expect(resolveActiveSection(atProjects, 1550, 900, 3300)).toBe('projects');

    // Reaching bottom activates footer 'links' even if its top is still below threshold
    const atBottom: SectionMeasurement[] = [
      { id: 'index', top: -2400 },
      { id: 'overview', top: -1680 },
      { id: 'projects', top: -900 },
      { id: 'links', top: 400 },
    ];
    expect(resolveActiveSection(atBottom, 2400, 900, 3300)).toBe('links');
  });

  it('tracks mouse pointer and disables cleanly under prefers-reduced-motion: reduce', () => {
    let reduced = false;
    const changeListeners = new Set<(e: { matches: boolean }) => void>();

    (globalThis as unknown as { window: unknown }).window = {
      matchMedia: () => ({
        get matches() {
          return reduced;
        },
        addEventListener: (_: string, fn: (e: { matches: boolean }) => void) =>
          changeListeners.add(fn),
        removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) =>
          changeListeners.delete(fn),
      }),
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => undefined,
    };

    const { el, dispatch, attrs, vars } = createFakeElement(400, 200);
    const detach = attachCursorSpotlight(el, { exportNormalized: true });

    // Touch events must be ignored
    dispatch('pointermove', { pointerType: 'touch', clientX: 200, clientY: 100 });
    expect(attrs.get('data-spot')).toBeUndefined();

    // Mouse event activates spotlight and exports normalized coordinates
    dispatch('pointermove', { pointerType: 'mouse', clientX: 300, clientY: 150 });
    expect(attrs.get('data-spot')).toBe('on');
    expect(vars.get('--mx')).toBe('200.0px');
    expect(vars.get('--my')).toBe('100.0px');
    expect(vars.get('--mx-pct')).toBe('50.00%');
    expect(vars.get('--px')).toBe('0.000');

    // Dynamically enabling prefers-reduced-motion resets everything immediately
    reduced = true;
    for (const fn of changeListeners) {
      fn({ matches: true });
    }
    expect(attrs.get('data-spot')).toBeUndefined();
    expect(vars.size).toBe(0);

    // Further pointer moves stay completely inert
    dispatch('pointermove', { pointerType: 'mouse', clientX: 350, clientY: 120 });
    expect(attrs.get('data-spot')).toBeUndefined();
    expect(vars.size).toBe(0);

    detach();
  });

  it('splits short/medium company names into staggered grapheme tokens and keeps complex/long names intact', () => {
    const shortName = splitWordmarkTokens('Nova');
    expect(shortName.mode).toBe('chars');
    expect(shortName.words).toHaveLength(1);
    expect(shortName.words[0]?.chars.map((c) => [c.char, c.slot])).toEqual([
      ['N', 0],
      ['o', 1],
      ['v', 2],
      ['a', 3],
    ]);

    const multiWord = splitWordmarkTokens('Northstar Systems');
    expect(multiWord.mode).toBe('chars');
    expect(multiWord.words).toHaveLength(2);
    const allSlots = multiWord.words.flatMap((w) => w.chars.map((c) => c.slot));
    expect(allSlots[0]).toBe(0);
    expect(allSlots[allSlots.length - 1]).toBe(7);

    // Complex cursive scripts (Arabic) stay cohesive so glyph shaping never breaks
    expect(splitWordmarkTokens('شركة تجريبية').mode).toBe('whole');

    // Very long unbroken strings stay cohesive
    expect(splitWordmarkTokens('SuperLongCompanyNameBeyondTwentyFourChars').mode).toBe('whole');
  });
});
