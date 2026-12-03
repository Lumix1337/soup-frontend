import { useEffect, useRef } from 'preact/hooks';
import { attachCursorSpotlight } from '../data/motion';
import type {
  NormalizedCompany,
  NormalizedProject,
  StatusCount,
} from '../data/types';
import { projectHref } from '../data/router';
import { HeroBackdrop } from './HeroBackdrop';
import { ArrowRightIcon, MailIcon } from './Icons';

interface HeroProps {
  company: NormalizedCompany;
  projects: NormalizedProject[];
  readyCount: number;
  statusCounts: StatusCount[];
  onJumpToProjects: () => void;
  sectionRef?: (el: HTMLElement | null) => void;
}

export function Hero({
  company,
  projects,
  readyCount,
  statusCounts,
  onJumpToProjects,
  sectionRef,
}: HeroProps) {
  const stageRef = useRef<HTMLElement>(null);
  const totalProjects = projects.length;
  const firstAbout = company.aboutParagraphs[0] ?? null;
  const showGlanceCards = totalProjects > 0 && totalProjects <= 6;
  const showSummaryStrip = totalProjects > 6 && statusCounts.length > 0;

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

        {showGlanceCards && (
          <div class="hero-lineup">
            <p class="hero-lineup__label">
              <span class="ember-sq" aria-hidden="true" />
              <span>Every project at a glance — select any to learn more</span>
            </p>
            <ul role="list" class="hero-glance-grid">
              {projects.map((project) => (
                <li key={project.id} class="hero-glance-grid__item">
                  <a
                    href={projectHref(project.id)}
                    class="hero-glance-card"
                    dir="auto"
                  >
                    <div class="hero-glance-card__top">
                      <span
                        class={`hero-glance-card__status hero-glance-card__status--${project.status.tone}`}
                      >
                        <span
                          class={`status-dot status-dot--${project.status.tone}`}
                          aria-hidden="true"
                        />
                        <span class="wrap-text">{project.status.label}</span>
                      </span>
                      <ArrowRightIcon
                        size={14}
                        className="hero-glance-card__arrow"
                      />
                    </div>

                    <div class="hero-glance-card__heading">
                      <span class="hero-glance-card__name wrap-text">
                        {project.name}
                      </span>
                      {project.category && (
                        <span class="hero-glance-card__cat wrap-text">
                          {project.category}
                        </span>
                      )}
                    </div>

                    {project.tagline && (
                      <p class="hero-glance-card__tagline wrap-text">
                        {project.tagline}
                      </p>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showSummaryStrip && (
          <div class="hero-lineup">
            <p class="hero-lineup__label">
              <span class="ember-sq" aria-hidden="true" />
              <span>Availability summary across all {totalProjects} projects</span>
            </p>
            <ul role="list" class="hero-lineup__list">
              {statusCounts.map((item) => (
                <li key={item.raw}>
                  <span class="lineup-pill lineup-pill--static" dir="auto">
                    <span
                      class={`status-dot status-dot--${item.tone}`}
                      aria-hidden="true"
                    />
                    <span class="lineup-pill__name wrap-text">{item.label}</span>
                    <span
                      class={`lineup-pill__status lineup-pill__status--${item.tone}`}
                    >
                      · {item.count}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
