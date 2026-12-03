import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  computeStatusCounts,
  extractFacets,
  filterProjects,
  hasActiveFilters,
  sortProjects,
} from './data/catalog';
import {
  useHomeScrollSpy,
  useScrollRevealFallback,
  type HomeSectionId,
} from './data/motion';
import { normalizeSiteData } from './data/normalize';
import { homeHref, parseHashRoute, type Route } from './data/router';
import type { FilterState, NormalizedSiteData } from './data/types';
import { CompanyFooter } from './components/CompanyFooter';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ArrowLeftIcon, ArrowRightIcon } from './components/Icons';
import { OverviewBento } from './components/OverviewBento';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetail } from './components/ProjectDetail';
import { ShowcaseCard } from './components/ShowcaseCard';

const INITIAL_FILTERS: FilterState = {
  query: '',
  status: '',
  category: '',
  tag: '',
};

type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; data: NormalizedSiteData };

export function App() {
  const [loadState, setLoadState] = useState<LoadState>({ kind: 'loading' });
  const [route, setRoute] = useState<Route>(() =>
    parseHashRoute(window.location.hash)
  );
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [announcement, setAnnouncement] = useState('');
  const hasNavigatedRef = useRef(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const overviewRef = useRef<HTMLElement | null>(null);
  const catalogSectionRef = useRef<HTMLElement>(null);
  const catalogHeadingRef = useRef<HTMLHeadingElement>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  const getHomeSections = useCallback(
    (): ReadonlyArray<{ id: HomeSectionId; el: HTMLElement | null }> => [
      { id: 'index', el: heroRef.current },
      { id: 'overview', el: overviewRef.current },
      { id: 'projects', el: catalogSectionRef.current },
      { id: 'links', el: footerRef.current },
    ],
    []
  );

  const activeSection = useHomeScrollSpy(
    loadState.kind === 'ready' && route.kind === 'home',
    getHomeSections
  );

  const announce = useCallback((message: string) => {
    setAnnouncement('');
    window.requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch('./site.json', {
          cache: 'no-cache',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Could not load site.json (HTTP ${response.status}).`);
        }
        const json: unknown = await response.json();
        const normalized = normalizeSiteData(json);
        setLoadState({ kind: 'ready', data: normalized });
      } catch (err) {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error ? err.message : 'Unable to load site data.';
        setLoadState({ kind: 'error', message });
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      hasNavigatedRef.current = true;
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const sortedProjects = useMemo(() => {
    if (loadState.kind !== 'ready') return [];
    return sortProjects(loadState.data.projects);
  }, [loadState]);

  const statusCounts = useMemo(
    () => computeStatusCounts(sortedProjects),
    [sortedProjects]
  );

  const readyProjects = useMemo(
    () => sortedProjects.filter((p) => p.status.raw === 'released'),
    [sortedProjects]
  );

  const readyCount = readyProjects.length;

  const facets = useMemo(() => extractFacets(sortedProjects), [sortedProjects]);

  const visibleProjects = useMemo(
    () => filterProjects(sortedProjects, filters),
    [sortedProjects, filters]
  );

  const revealKey = `${loadState.kind}:${route.kind}:${
    route.kind === 'project' ? route.id : ''
  }:${visibleProjects.length}:${filters.query}:${filters.status}:${filters.category}:${filters.tag}`;
  useScrollRevealFallback(shellRef, revealKey);

  // Present up to 2 featured projects as full-width Showcase cards when browsing unfiltered
  // (keeps 4-project sets bold and 40-project sets fast to scan)
  const { showcaseProjects, gridProjects } = useMemo(() => {
    const filtering = hasActiveFilters(filters);
    if (filtering || visibleProjects.length === 0) {
      return { showcaseProjects: [], gridProjects: visibleProjects };
    }
    const maxShowcases = visibleProjects.length <= 8 ? 2 : 1;
    const featuredIds = new Set(
      visibleProjects
        .filter((p) => p.featured)
        .slice(0, maxShowcases)
        .map((p) => p.id)
    );
    return {
      showcaseProjects: visibleProjects.filter((p) => featuredIds.has(p.id)),
      gridProjects: visibleProjects.filter((p) => !featuredIds.has(p.id)),
    };
  }, [visibleProjects, filters]);

  const activeProject = useMemo(() => {
    if (loadState.kind !== 'ready' || route.kind !== 'project') return null;
    return loadState.data.projectsById.get(route.id) ?? null;
  }, [loadState, route]);

  useEffect(() => {
    if (loadState.kind !== 'ready') return;
    const companyName = loadState.data.company.name;
    const descMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );

    if (route.kind === 'project') {
      if (activeProject) {
        document.title = `${activeProject.name} — ${companyName}`;
        if (descMeta) {
          descMeta.content =
            activeProject.summary ??
            activeProject.tagline ??
            `${activeProject.name} by ${companyName}`;
        }
      } else {
        document.title = `Project not found — ${companyName}`;
      }
    } else {
      document.title = companyName;
      if (descMeta && loadState.data.company.tagline) {
        descMeta.content = loadState.data.company.tagline;
      }
    }

    if (hasNavigatedRef.current) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      const heading = document.getElementById('main-heading');
      heading?.focus({ preventScroll: true });
    }
  }, [loadState, route, activeProject]);

  useEffect(() => {
    if (loadState.kind !== 'ready' || route.kind !== 'home') return;
    if (!hasActiveFilters(filters)) return;

    const timer = window.setTimeout(() => {
      const count = visibleProjects.length;
      announce(
        count === 1
          ? 'Showing 1 matching project.'
          : `Showing ${count} matching projects.`
      );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [filters, visibleProjects.length, loadState.kind, route.kind, announce]);

  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    announce('All filters cleared.');
  }, [announce]);

  const handleJumpToOverview = useCallback(() => {
    overviewRef.current?.scrollIntoView();
  }, []);

  const handleJumpToProjects = useCallback(() => {
    catalogHeadingRef.current?.scrollIntoView();
    catalogHeadingRef.current?.focus({ preventScroll: true });
  }, []);

  const handleJumpToFooter = useCallback(() => {
    footerRef.current?.scrollIntoView();
  }, []);

  const handleSelectStatusFromBento = useCallback((statusRaw: string) => {
    setFilters((prev) => ({ ...prev, status: statusRaw }));
    if (statusRaw) {
      window.requestAnimationFrame(() => {
        catalogHeadingRef.current?.scrollIntoView();
      });
    }
  }, []);

  const handleSelectTagFromDetail = useCallback((tag: string) => {
    setFilters({ ...INITIAL_FILTERS, tag });
    window.location.hash = homeHref();
  }, []);

  if (loadState.kind === 'loading') {
    return (
      <div class="site-shell">
        <main id="main-content" class="site-main">
          <div class="container catalog-section">
            <div class="state-panel" aria-busy="true">
              <h1 id="main-heading" tabIndex={-1} class="state-panel__title">
                Loading projects…
              </h1>
              <p class="state-panel__text">
                Reading company and project information.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (loadState.kind === 'error') {
    return (
      <div class="site-shell">
        <main id="main-content" class="site-main">
          <div class="container catalog-section">
            <div class="state-panel" role="alert">
              <h1 id="main-heading" tabIndex={-1} class="state-panel__title">
                Could not load site content
              </h1>
              <p class="state-panel__text wrap-text">{loadState.message}</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const { company } = loadState.data;
  const filteringActive = hasActiveFilters(filters);

  return (
    <div ref={shellRef} class="site-shell">
      <Header
        companyName={company.name}
        totalProjects={sortedProjects.length}
        route={route}
        activeSection={activeSection}
        onJumpToOverview={handleJumpToOverview}
        onJumpToProjects={handleJumpToProjects}
        onJumpToFooter={handleJumpToFooter}
      />

      <main id="main-content" class="site-main">
        {route.kind === 'home' && (
          <div class="view-enter">
            {/* ACT 1 — Monumental Hero */}
            <Hero
              company={company}
              projects={sortedProjects}
              readyCount={readyCount}
              statusCounts={statusCounts}
              onJumpToProjects={handleJumpToProjects}
              sectionRef={(el) => {
                heroRef.current = el;
              }}
            />

            {/* ACT 2 — Full-Bleed Inverted Contrast Bento Section */}
            <OverviewBento
              company={company}
              totalProjects={sortedProjects.length}
              readyProjects={readyProjects}
              statusCounts={statusCounts}
              activeStatus={filters.status}
              onSelectStatus={handleSelectStatusFromBento}
              sectionRef={(el) => {
                overviewRef.current = el;
              }}
            />

            {/* ACT 3 — Full Project Directory (Showcase + Split-Module Grid) */}
            <section
              id="section-projects"
              ref={catalogSectionRef}
              tabIndex={-1}
              class="catalog-section"
              aria-labelledby="projects-heading"
            >
              <div class="container">
                <div class="catalog-header reveal-on-scroll">
                  <div>
                    <p class="catalog-header__eyebrow">All projects</p>
                    <h2
                      id="projects-heading"
                      ref={catalogHeadingRef}
                      tabIndex={-1}
                      class="catalog-header__title"
                    >
                      What each project does
                    </h2>
                    <p class="catalog-header__sub">
                      Every project below is explained in plain words — what it
                      does, who it is for, and whether you can use it today.
                    </p>
                  </div>
                  <p class="catalog-header__count">
                    {filteringActive
                      ? `${visibleProjects.length} of ${sortedProjects.length} shown`
                      : `${sortedProjects.length} ${
                          sortedProjects.length === 1 ? 'project' : 'projects'
                        }`}
                  </p>
                </div>

                {sortedProjects.length > 0 && (
                  <FilterBar
                    filters={filters}
                    totalProjects={sortedProjects.length}
                    statusCounts={statusCounts}
                    categories={facets.categories}
                    tags={facets.tags}
                    onChange={setFilters}
                    onReset={handleResetFilters}
                  />
                )}

                {visibleProjects.length > 0 ? (
                  <>
                    {showcaseProjects.length > 0 && (
                      <ul
                        role="list"
                        class="showcase-stack"
                        aria-label="Featured projects"
                      >
                        {showcaseProjects.map((project) => (
                          <ShowcaseCard
                            key={project.id}
                            project={project}
                            activeTag={filters.tag}
                            onSelectTag={(tag) =>
                              setFilters((prev) => ({ ...prev, tag }))
                            }
                          />
                        ))}
                      </ul>
                    )}

                    {gridProjects.length > 0 && (
                      <ul
                        role="list"
                        class={
                          gridProjects.length === 1
                            ? 'project-grid project-grid--single'
                            : 'project-grid'
                        }
                        aria-label={
                          showcaseProjects.length > 0
                            ? 'More projects'
                            : 'Projects'
                        }
                      >
                        {gridProjects.map((project) => (
                          <ProjectCard
                            key={project.id}
                            project={project}
                            activeTag={filters.tag}
                            onSelectTag={(tag) =>
                              setFilters((prev) => ({ ...prev, tag }))
                            }
                          />
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <div class="state-panel">
                    <h3 class="state-panel__title">No matching projects</h3>
                    <p class="state-panel__text">
                      Try clearing your search terms or resetting one of the
                      active filters.
                    </p>
                    {filteringActive && (
                      <button
                        type="button"
                        class="split-btn"
                        onClick={handleResetFilters}
                      >
                        <span class="split-btn__cap" aria-hidden="true">
                          <ArrowRightIcon size={14} />
                        </span>
                        <span class="split-btn__label">Show all projects</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {route.kind === 'project' && activeProject && (
          <ProjectDetail
            project={activeProject}
            onSelectTag={handleSelectTagFromDetail}
            onAnnounce={announce}
          />
        )}

        {route.kind === 'project' && !activeProject && (
          <div class="container catalog-section view-enter">
            <div class="state-panel">
              <h1 id="main-heading" tabIndex={-1} class="state-panel__title">
                Project not found
              </h1>
              <p class="state-panel__text wrap-text">
                No project matches the identifier “{route.id}”.
              </p>
              <a href={homeHref()} class="split-btn split-btn--back">
                <span class="split-btn__cap" aria-hidden="true">
                  <ArrowLeftIcon size={14} />
                </span>
                <span class="split-btn__label">Back to all projects</span>
              </a>
            </div>
          </div>
        )}
      </main>

      {/* ACT 4 — Full-Bleed Accent 3D Wireframe Footer */}
      <CompanyFooter
        company={company}
        totalProjects={sortedProjects.length}
        readyCount={readyCount}
        footerRef={(el) => {
          footerRef.current = el;
        }}
      />

      <div class="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
