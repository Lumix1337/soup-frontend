import { useRef } from 'preact/hooks';
import {
  useScrollProgressFallback,
  type HomeSectionId,
} from '../data/motion';
import { homeHref, type Route } from '../data/router';
import { ArrowLeftIcon, ArrowRightIcon, BrandMark } from './Icons';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  companyName: string;
  totalProjects: number;
  route: Route;
  activeSection: HomeSectionId;
  onJumpToOverview: () => void;
  onJumpToProjects: () => void;
  onJumpToFooter: () => void;
}

export function Header({
  companyName,
  totalProjects,
  route,
  activeSection,
  onJumpToOverview,
  onJumpToProjects,
  onJumpToFooter,
}: HeaderProps) {
  const progressRef = useRef<HTMLDivElement>(null);
  useScrollProgressFallback(progressRef);

  const handleSkip = (event: MouseEvent) => {
    event.preventDefault();
    const target =
      document.getElementById('main-heading') ??
      document.getElementById('main-content');
    if (target) {
      target.focus();
      target.scrollIntoView();
    }
  };

  const handleNav = (event: MouseEvent, fn: () => void) => {
    if (route.kind === 'home') {
      event.preventDefault();
      fn();
    }
  };

  const isHomeTabActive = (section: HomeSectionId) =>
    route.kind === 'home' && activeSection === section;

  const isProjectsActive =
    route.kind === 'project' || isHomeTabActive('projects');

  return (
    <header class="site-header">
      <a
        href="#main-content"
        class="skip-link visually-hidden"
        onClick={handleSkip}
      >
        Skip to content
      </a>

      <div class="container site-header__inner">
        <div class="site-header__left">
          <a href={homeHref()} class="site-brand" dir="auto">
            <BrandMark size={22} />
            <span class="site-brand__name">{companyName}</span>
          </a>

          <nav class="ide-tabs" aria-label="Primary">
            <a
              href={homeHref()}
              class={
                isHomeTabActive('index')
                  ? 'ide-tabs__link ide-tabs__link--active'
                  : 'ide-tabs__link'
              }
              aria-current={isHomeTabActive('index') ? 'true' : undefined}
              onClick={(e) => handleNav(e, () => window.scrollTo({ top: 0 }))}
            >
              Home
            </a>
            <a
              href={homeHref()}
              class={
                isHomeTabActive('overview')
                  ? 'ide-tabs__link ide-tabs__link--active'
                  : 'ide-tabs__link'
              }
              aria-current={isHomeTabActive('overview') ? 'true' : undefined}
              onClick={(e) => handleNav(e, onJumpToOverview)}
            >
              Overview
            </a>
            <a
              href={homeHref()}
              class={
                isProjectsActive
                  ? 'ide-tabs__link ide-tabs__link--active'
                  : 'ide-tabs__link'
              }
              aria-current={
                route.kind === 'project'
                  ? 'page'
                  : isHomeTabActive('projects')
                    ? 'true'
                    : undefined
              }
              onClick={(e) => handleNav(e, onJumpToProjects)}
            >
              Projects ({totalProjects})
            </a>
            <a
              href={homeHref()}
              class={
                isHomeTabActive('links')
                  ? 'ide-tabs__link ide-tabs__link--active'
                  : 'ide-tabs__link'
              }
              aria-current={isHomeTabActive('links') ? 'true' : undefined}
              onClick={(e) => handleNav(e, onJumpToFooter)}
            >
              Contact
            </a>
          </nav>
        </div>

        <div class="site-header__actions">
          <ThemeToggle />

          {route.kind === 'home' ? (
            <button
              type="button"
              class="split-btn split-btn--sm split-btn--header"
              onClick={onJumpToProjects}
            >
              <span class="split-btn__cap" aria-hidden="true">
                <ArrowRightIcon size={14} />
              </span>
              <span class="split-btn__label">See projects</span>
            </button>
          ) : (
            <a
              href={homeHref()}
              class="split-btn split-btn--sm split-btn--header split-btn--back"
            >
              <span class="split-btn__cap" aria-hidden="true">
                <ArrowLeftIcon size={14} />
              </span>
              <span class="split-btn__label">All projects</span>
            </a>
          )}
        </div>
      </div>

      <div class="scroll-progress" ref={progressRef} aria-hidden="true" />
    </header>
  );
}
