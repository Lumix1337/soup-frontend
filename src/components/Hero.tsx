import { useEffect, useRef } from 'preact/hooks';
import { attachCursorSpotlight } from '../data/motion';
import type { NormalizedCompany, NormalizedProject } from '../data/types';
import { projectHref } from '../data/router';
import { HeroBackdrop } from './HeroBackdrop';
import { ArrowRightIcon, MailIcon } from './Icons';

interface HeroProps {
  company: NormalizedCompany;
  projects: NormalizedProject[];
  readyCount: number;
  onJumpToProjects: () => void;
  sectionRef?: (el: HTMLElement | null) => void;
}

export function Hero({
  company,
  projects,
  readyCount,
  onJumpToProjects,
  sectionRef,
}: HeroProps) {
  const stageRef = useRef<HTMLElement>(null);
  const totalProjects = projects.length;
  const firstAbout = company.aboutParagraphs[0] ?? null;
  const showQuickLineup = totalProjects > 0 && totalProjects <= 8;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    return attachCursorSpotlight(el, {
      ease: 0.13,
      exportNormalized: true,
    });
  }, []);

  const setRefs = (el: HTMLElement | null) => {
    stageRef.current = el;
    sectionRef?.(el);
  };

  return (
    <section
      id="section-index"
      ref={setRefs}
      tabIndex={-1}
      class="hero-stage"
      aria-labelledby="main-heading"
    >
      <HeroBackdrop />

      <div class="container hero-stage__inner">
        <div class="hero-stage__top">
          <div class="hero-stage__left">
            <p class="hero-kicker">
              <span class="led-dot" aria-hidden="true" />
              <span>
                {totalProjects} {totalProjects === 1 ? 'project' : 'projects'}
              </span>
              {readyCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{readyCount} ready to use today</span>
                </>
              )}
            </p>

            <h1
              id="main-heading"
              tabIndex={-1}
              class="hero-stage__title wrap-text"
              dir="auto"
            >
              {company.name}
            </h1>

            {company.tagline && (
              <p class="hero-stage__tagline wrap-text" dir="auto">
                {company.tagline}
              </p>
            )}
          </div>

          <div class="hero-stage__right">
            {firstAbout && (
              <div class="hero-stage__about-block">
                <p class="hero-stage__eyebrow">What the company does</p>
                <p class="hero-stage__lead wrap-text" dir="auto">
                  {firstAbout}
                </p>
              </div>
            )}

            <div class="hero-stage__cta-group">
              {totalProjects > 0 && (
                <button
                  type="button"
                  class="split-btn"
                  onClick={onJumpToProjects}
                >
                  <span class="split-btn__cap" aria-hidden="true">
                    <ArrowRightIcon size={16} />
                  </span>
                  <span class="split-btn__label">
                    See all {totalProjects}{' '}
                    {totalProjects === 1 ? 'project' : 'projects'}
                  </span>
                </button>
              )}

              {company.email && (
                <span class="hero-stage__email">
                  <MailIcon size={14} />
                  {company.emailHref ? (
                    <a href={company.emailHref} class="wrap-text">
                      {company.email}
                    </a>
                  ) : (
                    <span class="wrap-text">{company.email}</span>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        {showQuickLineup && (
          <div class="hero-lineup">
            <p class="hero-lineup__label">
              <span class="ember-sq" aria-hidden="true" />
              <span>Every project at a glance — click any to learn more</span>
            </p>
            <ul role="list" class="hero-lineup__list">
              {projects.map((project) => (
                <li key={project.id}>
                  <a
                    href={projectHref(project.id)}
                    class="lineup-pill"
                    dir="auto"
                  >
                    <span
                      class={`status-dot status-dot--${project.status.tone}`}
                      aria-hidden="true"
                    />
                    <span class="lineup-pill__name wrap-text">
                      {project.name}
                    </span>
                    {project.category && (
                      <span class="lineup-pill__cat wrap-text">
                        · {project.category}
                      </span>
                    )}
                    <span
                      class={`lineup-pill__status lineup-pill__status--${project.status.tone}`}
                    >
                      · {project.status.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
