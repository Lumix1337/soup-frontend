import { useEffect, useRef, useState } from 'preact/hooks';
import type { RefObject } from 'preact';

export type HomeSectionId = 'index' | 'overview' | 'projects' | 'links';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function supportsScrollViewTimeline(): boolean {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false;
  }
  return CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
}

export function supportsNamedViewTimeline(): boolean {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false;
  }
  return CSS.supports(
    '(animation-timeline: view()) and (animation-range: entry) and (view-timeline-name: --x)'
  );
}

const COMPLEX_SCRIPT_RE =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u0D7F\u0E00-\u0E7F\uFB50-\uFDFF\uFE70-\uFEFF]/;

function segmentGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const SegmenterCtor = (
      Intl as unknown as {
        Segmenter: new (
          locale?: string,
          opts?: { granularity: 'grapheme' }
        ) => { segment(input: string): Iterable<{ segment: string }> };
      }
    ).Segmenter;
    const seg = new SegmenterCtor(undefined, { granularity: 'grapheme' });
    const out: string[] = [];
    for (const part of seg.segment(text)) {
      out.push(part.segment);
    }
    return out;
  }
  return Array.from(text);
}

export interface WordmarkCharToken {
  char: string;
  index: number;
  slot: number;
}

export interface WordmarkWordToken {
  word: string;
  chars: WordmarkCharToken[];
}

export interface WordmarkSplit {
  mode: 'chars' | 'whole';
  words: WordmarkWordToken[];
}

/**
 * Splits short/medium company wordmarks into grapheme-cluster letters for staggered
 * scroll-driven kinetic animation while preserving complex cursive scripts (Arabic, Indic, Thai)
 * and very long names as cohesive blocks so glyph shaping never breaks.
 */
export function splitWordmarkTokens(name: string): WordmarkSplit {
  const trimmed = name.trim();
  if (!trimmed || COMPLEX_SCRIPT_RE.test(trimmed)) {
    return { mode: 'whole', words: [] };
  }

  const rawWords = trimmed.split(/\s+/).filter(Boolean);
  const segmentedWords = rawWords.map((word) => ({
    word,
    graphemes: segmentGraphemes(word),
  }));
  const totalChars = segmentedWords.reduce((sum, w) => sum + w.graphemes.length, 0);

  if (totalChars === 0 || totalChars > 24) {
    return { mode: 'whole', words: [] };
  }

  const maxSlot = Math.min(totalChars - 1, 7);
  let cursor = 0;

  const words: WordmarkWordToken[] = segmentedWords.map(({ word, graphemes }) => ({
    word,
    chars: graphemes.map((char) => {
      const index = cursor;
      cursor += 1;
      const slot =
        totalChars <= 1
          ? 0
          : Math.min(7, Math.round((index / (totalChars - 1)) * maxSlot));
      return { char, index, slot };
    }),
  }));

  return { mode: 'chars', words };
}

export function supportsRootScrollTimeline(): boolean {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false;
  }
  return CSS.supports('animation-timeline', 'scroll()');
}

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * factor;
}

export function computeScrollProgress(
  scrollY: number,
  scrollHeight: number,
  clientHeight: number
): number {
  const maxScroll = scrollHeight - clientHeight;
  if (maxScroll <= 0) return 0;
  return clamp(scrollY / maxScroll, 0, 1);
}

export interface SectionMeasurement {
  id: HomeSectionId;
  top: number;
}

/**
 * Determines which section owns the current viewport reading line.
 * When scrolled to the very bottom of the page, activates the last section ('links').
 */
export function resolveActiveSection(
  sections: readonly SectionMeasurement[],
  scrollY: number,
  viewportHeight: number,
  documentHeight: number,
  headerOffset = 120
): HomeSectionId {
  const first = sections[0];
  const last = sections[sections.length - 1];
  if (!first || !last) return 'index';

  const atBottom =
    documentHeight > viewportHeight + 24 &&
    scrollY + viewportHeight >= documentHeight - 48;
  if (atBottom) {
    return last.id;
  }

  const threshold = Math.max(headerOffset, Math.round(viewportHeight * 0.28));
  let active = first.id;
  for (const section of sections) {
    if (section.top <= threshold) {
      active = section.id;
    } else {
      break;
    }
  }
  return active;
}

export interface SpotlightOptions {
  /** Smoothing factor per frame (0..1). Lower = more fluid trailing glow. */
  ease?: number;
  /** Optional subtle normalized offset (-1..1) exported as --px / --py for parallax/orb pull. */
  exportNormalized?: boolean;
}

/**
 * Smooth GPU-friendly cursor spotlight tracker.
 * Updates CSS variables (--mx, --my, --mx-pct, --my-pct, and optional --px, --py)
 * directly on the DOM node via requestAnimationFrame (zero Preact re-renders).
 * Automatically disabled for touch pointers and prefers-reduced-motion: reduce.
 */
export function attachCursorSpotlight(
  el: HTMLElement,
  options: SpotlightOptions = {}
): () => void {
  const ease = options.ease ?? 0.16;
  const exportNormalized = options.exportNormalized ?? false;

  let rafId = 0;
  let active = false;
  let initialized = false;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let boxWidth = 1;
  let boxHeight = 1;
  let reduced = prefersReducedMotion();

  const mediaQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(REDUCED_MOTION_QUERY)
      : null;

  const stopLoop = () => {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const resetState = () => {
    stopLoop();
    active = false;
    initialized = false;
    el.removeAttribute('data-spot');
    el.style.removeProperty('--mx');
    el.style.removeProperty('--my');
    el.style.removeProperty('--mx-pct');
    el.style.removeProperty('--my-pct');
    if (exportNormalized) {
      el.style.removeProperty('--px');
      el.style.removeProperty('--py');
    }
  };

  const writeVars = (x: number, y: number) => {
    el.style.setProperty('--mx', `${x.toFixed(1)}px`);
    el.style.setProperty('--my', `${y.toFixed(1)}px`);
    const pctX = clamp((x / boxWidth) * 100, 0, 100);
    const pctY = clamp((y / boxHeight) * 100, 0, 100);
    el.style.setProperty('--mx-pct', `${pctX.toFixed(2)}%`);
    el.style.setProperty('--my-pct', `${pctY.toFixed(2)}%`);
    if (exportNormalized) {
      const nx = clamp((x / boxWidth) * 2 - 1, -1, 1);
      const ny = clamp((y / boxHeight) * 2 - 1, -1, 1);
      el.style.setProperty('--px', nx.toFixed(3));
      el.style.setProperty('--py', ny.toFixed(3));
    }
  };

  const tick = () => {
    rafId = 0;
    if (reduced) {
      resetState();
      return;
    }

    currentX = lerp(currentX, targetX, ease);
    currentY = lerp(currentY, targetY, ease);
    writeVars(currentX, currentY);

    const dx = Math.abs(targetX - currentX);
    const dy = Math.abs(targetY - currentY);
    if (dx > 0.35 || dy > 0.35) {
      rafId = window.requestAnimationFrame(tick);
    } else if (!active && exportNormalized) {
      // Settled back at center after pointer left
      el.removeAttribute('data-spot');
    }
  };

  const schedule = () => {
    if (rafId === 0) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (reduced || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    boxWidth = rect.width;
    boxHeight = rect.height;
    targetX = clamp(event.clientX - rect.left, 0, rect.width);
    targetY = clamp(event.clientY - rect.top, 0, rect.height);

    if (!initialized) {
      currentX = targetX;
      currentY = targetY;
      initialized = true;
      writeVars(currentX, currentY);
    }

    if (!active) {
      active = true;
      el.setAttribute('data-spot', 'on');
    }

    schedule();
  };

  const onPointerLeave = () => {
    active = false;
    if (exportNormalized && !reduced && initialized) {
      // Glide orb / parallax softly back to center
      targetX = boxWidth * 0.5;
      targetY = boxHeight * 0.5;
      schedule();
      return;
    }
    el.removeAttribute('data-spot');
    stopLoop();
  };

  const onReducedChange = (e: MediaQueryListEvent) => {
    reduced = e.matches;
    if (reduced) {
      resetState();
    }
  };

  el.addEventListener('pointermove', onPointerMove, { passive: true });
  el.addEventListener('pointerleave', onPointerLeave, { passive: true });
  mediaQuery?.addEventListener('change', onReducedChange);

  return () => {
    stopLoop();
    el.removeEventListener('pointermove', onPointerMove);
    el.removeEventListener('pointerleave', onPointerLeave);
    mediaQuery?.removeEventListener('change', onReducedChange);
    resetState();
  };
}

export function useCursorSpotlight<T extends HTMLElement>(
  options?: SpotlightOptions
): RefObject<T> {
  const ref = useRef<T>(null);
  const ease = options?.ease;
  const exportNormalized = options?.exportNormalized;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return attachCursorSpotlight(el, { ease, exportNormalized });
  }, [ease, exportNormalized]);

  return ref;
}

/**
 * Fallback scroll-reveal observer for browsers without CSS scroll-driven
 * animation-timeline: view() + animation-range: entry support.
 * When native CSS scroll-driven animations are supported or reduced motion is active,
 * this hook does zero work.
 */
export function useScrollRevealFallback(
  rootRef: RefObject<HTMLElement>,
  reobserveKey: string
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) {
      return;
    }

    const needGeneralFallback = !supportsScrollViewTimeline();
    const needFooterFallback = !supportsNamedViewTimeline();
    if (!needGeneralFallback && !needFooterFallback) {
      return;
    }

    const targets: HTMLElement[] = [];
    if (needGeneralFallback) {
      targets.push(...Array.from(root.querySelectorAll<HTMLElement>('.reveal-on-scroll')));
    }
    if (needFooterFallback) {
      targets.push(
        ...Array.from(root.querySelectorAll<HTMLElement>('.accent-footer[data-footer-animate]'))
      );
    }
    if (targets.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      for (const el of targets) {
        el.setAttribute('data-revealed', 'true');
      }
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.04,
      }
    );

    const vh = window.innerHeight || 800;
    for (const el of targets) {
      el.setAttribute('data-reveal-fallback', 'true');
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        el.setAttribute('data-revealed', 'true');
      } else {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
  }, [rootRef, reobserveKey]);
}

/**
 * Fallback scroll-progress bar updater for browsers without
 * CSS animation-timeline: scroll(). Native CSS handles modern Chromium/Safari.
 */
export function useScrollProgressFallback(barRef: RefObject<HTMLDivElement>): void {
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    if (prefersReducedMotion() || supportsRootScrollTimeline()) {
      return;
    }

    bar.setAttribute('data-progress-fallback', 'true');
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const progress = computeScrollProgress(
        window.scrollY,
        doc.scrollHeight,
        window.innerHeight
      );
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [barRef]);
}

/**
 * Tracks which home section (index, overview, projects, links) is currently in view
 * so the sticky IDE top bar updates its active tab and aria-current live on scroll.
 */
export function useHomeScrollSpy(
  enabled: boolean,
  getSectionElements: () => ReadonlyArray<{ id: HomeSectionId; el: HTMLElement | null }>
): HomeSectionId {
  const [active, setActive] = useState<HomeSectionId>('index');

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;

    const compute = () => {
      rafId = 0;
      const entries = getSectionElements();
      const measured: SectionMeasurement[] = [];
      for (const entry of entries) {
        if (!entry.el) continue;
        measured.push({
          id: entry.id,
          top: entry.el.getBoundingClientRect().top,
        });
      }
      if (measured.length === 0) return;

      const next = resolveActiveSection(
        measured,
        window.scrollY,
        window.innerHeight,
        document.documentElement.scrollHeight
      );
      setActive((prev) => (prev === next ? prev : next));
    };

    const schedule = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(compute);
      }
    };

    compute();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [enabled, getSectionElements]);

  return active;
}
