import { useCursorSpotlight } from '../data/motion';
import type { NormalizedProject } from '../data/types';
import { homeHref, projectHref } from '../data/router';
import { CopyCommand } from './CopyCommand';
import { HeroBackdrop } from './HeroBackdrop';
import { ArrowLeftIcon } from './Icons';
import { SafeImage } from './SafeImage';
import { SafeLink } from './SafeLink';
import { StatusBadge } from './StatusBadge';

interface ProjectDetailProps {
  project: NormalizedProject;
  onSelectTag: (tag: string) => void;
  onAnnounce: (message: string) => void;
}

export function ProjectDetail({
  project,
  onSelectTag,
  onAnnounce,
}: ProjectDetailProps) {
  const detailHeroRef = useCursorSpotlight<HTMLElement>({
    ease: 0.13,
    exportNormalized: true,
  });
  const hasMainSections =
    project.descriptionParagraphs.length > 0 ||
    project.features.length > 0 ||
    project.childrenRefs.length > 0;

  return (
    <article class="view-enter">
      <header ref={detailHeroRef} class="detail-hero-wrap">
        <HeroBackdrop />
        <div class="container hero-stage__inner">
          <nav class="detail-breadcrumb" aria-label="Breadcrumb">
            <a href={homeHref()} class="split-btn split-btn--sm split-btn--back">
              <span class="split-btn__cap" aria-hidden="true">
                <ArrowLeftIcon size={14} />
              </span>
              <span class="split-btn__label">All projects</span>
            </a>

            {project.parentRef && (
              <>
                <span aria-hidden="true">/</span>
                <span>
                  part of{' '}
                  <a
                    href={projectHref(project.parentRef.id)}
                    class="wrap-text"
                    dir="auto"
                  >
                    {project.parentRef.name}
                  </a>
                </span>
              </>
            )}

            {!project.parentRef && project.parentId && (
              <>
                <span aria-hidden="true">/</span>
                <span class="wrap-text" dir="auto">
                  part of {project.parentId}
                </span>
              </>
            )}
          </nav>

          <div class="detail-hero__meta">
            <StatusBadge status={project.status} />
            {project.statusNote && (
              <span class="project-card__status-note" dir="auto">
                {project.statusNote}
              </span>
            )}
            {project.featured && (
              <span class="meta-chip meta-chip--featured">Featured</span>
            )}
            {project.category && (
              <span class="meta-chip" dir="auto">
                {project.category}
              </span>
            )}
          </div>

          <div class="detail-hero__title-row">
            <SafeImage
              src={project.image}
              alt={`${project.name} mark`}
              size="lg"
            />
            <div class="project-card__title-block">
              <h1
                id="main-heading"
                tabIndex={-1}
                class="detail-hero__title wrap-text"
                dir="auto"
              >
                {project.name}
              </h1>
              {project.tagline && (
                <p class="detail-hero__tagline wrap-text" dir="auto">
                  {project.tagline}
                </p>
              )}
            </div>
          </div>

          {project.summary && (
            <div class="detail-what">
              <p class="detail-what__label">What it does</p>
              <p class="detail-hero__summary wrap-text" dir="auto">
                {project.summary}
              </p>
            </div>
          )}

          {project.audience && (
            <div class="detail-audience">
              <p class="detail-audience__label">Who it is for</p>
              <p class="detail-audience__text wrap-text" dir="auto">
                {project.audience}
              </p>
            </div>
          )}

          {project.install && (
            <CopyCommand command={project.install} onAnnounce={onAnnounce} />
          )}

          {project.highlights.length > 0 && (
            <ul role="list" class="highlights-grid" aria-label="Key figures">
              {project.highlights.map((item, index) => (
                <li key={index} class="highlight-card">
                  {item.value && (
                    <span class="highlight-card__value wrap-text" dir="auto">
                      {item.value}
                    </span>
                  )}
                  {item.label && (
                    <span class="highlight-card__label wrap-text" dir="auto">
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <div class="container detail-body-section">
        <div
          class={
            hasMainSections
              ? 'detail-body detail-body--with-aside'
              : 'detail-body'
          }
        >
          {hasMainSections && (
            <div class="detail-main-col">
              {project.descriptionParagraphs.length > 0 && (
                <section
                  class="reveal-on-scroll reveal-on-scroll--tall"
                  aria-labelledby="overview-heading"
                >
                  <h2 id="overview-heading" class="detail-section__title">
                    <span class="ember-sq" aria-hidden="true" />
                    <span>How it works</span>
                  </h2>
                  <div class="prose">
                    {project.descriptionParagraphs.map((paragraph, index) => (
                      <p key={index} class="wrap-text" dir="auto">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {project.features.length > 0 && (
                <section
                  class="reveal-on-scroll reveal-on-scroll--tall"
                  aria-labelledby="capabilities-heading"
                >
                  <h2 id="capabilities-heading" class="detail-section__title">
                    <span class="ember-sq" aria-hidden="true" />
                    <span>What you can do with it</span>
                  </h2>
                  <ul role="list" class="features-grid">
                    {project.features.map((feature, index) => (
                      <li key={index} class="feature-card reveal-on-scroll">
                        <div class="feature-card__head">
                          <span class="feature-card__index">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span class="ember-sq" aria-hidden="true" />
                        </div>
                        <div class="feature-card__body">
                          {feature.title && (
                            <h3 class="feature-card__title wrap-text" dir="auto">
                              {feature.title}
                            </h3>
                          )}
                          {feature.text && (
                            <p class="feature-card__text wrap-text" dir="auto">
                              {feature.text}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.childrenRefs.length > 0 && (
                <section
                  class="reveal-on-scroll"
                  aria-labelledby="children-heading"
                >
                  <h2 id="children-heading" class="detail-section__title">
                    <span class="ember-sq" aria-hidden="true" />
                    <span>Related projects included</span>
                  </h2>
                  <ul role="list" class="related-list">
                    {project.childrenRefs.map((child) => (
                      <li key={child.id}>
                        <a href={projectHref(child.id)} class="related-card">
                          <div class="related-card__top">
                            <span
                              class="related-card__name wrap-text"
                              dir="auto"
                            >
                              {child.name}
                            </span>
                            <StatusBadge status={child.status} />
                          </div>
                          {child.tagline && (
                            <p
                              class="related-card__tagline wrap-text"
                              dir="auto"
                            >
                              {child.tagline}
                            </p>
                          )}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          <aside class="detail-aside" aria-label="Project metadata and links">
            {project.links.length > 0 && (
              <section
                class="aside-card reveal-on-scroll"
                aria-labelledby="links-heading"
              >
                <h2 id="links-heading" class="aside-card__title">
                  <span class="ember-sq" aria-hidden="true" />
                  <span>Links</span>
                </h2>
                <ul role="list" class="links-list">
                  {project.links.map((link, index) => (
                    <li key={`${link.label}-${index}`}>
                      <SafeLink link={link} variant="block" />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section
              class="aside-card reveal-on-scroll"
              aria-labelledby="details-heading"
            >
              <h2 id="details-heading" class="aside-card__title">
                <span class="ember-sq" aria-hidden="true" />
                <span>Quick facts</span>
              </h2>
              <dl class="meta-dl">
                <div class="meta-dl__row">
                  <dt class="meta-dl__term">Availability</dt>
                  <dd class="meta-dl__value" dir="auto">
                    {project.status.isKnown
                      ? project.status.availability
                      : project.status.label}
                  </dd>
                </div>

                {project.statusNote && (
                  <div class="meta-dl__row">
                    <dt class="meta-dl__term">Release note</dt>
                    <dd class="meta-dl__value" dir="auto">
                      {project.statusNote}
                    </dd>
                  </div>
                )}

                {project.category && (
                  <div class="meta-dl__row">
                    <dt class="meta-dl__term">Category</dt>
                    <dd class="meta-dl__value" dir="auto">
                      {project.category}
                    </dd>
                  </div>
                )}

                {project.license && (
                  <div class="meta-dl__row">
                    <dt class="meta-dl__term">License</dt>
                    <dd class="meta-dl__value meta-dl__value--mono" dir="auto">
                      {project.license}
                    </dd>
                  </div>
                )}

                {project.updated && (
                  <div class="meta-dl__row">
                    <dt class="meta-dl__term">Last updated</dt>
                    <dd class="meta-dl__value meta-dl__value--mono">
                      <time dateTime={project.updated}>{project.updated}</time>
                    </dd>
                  </div>
                )}

                {project.parentRef && (
                  <div class="meta-dl__row">
                    <dt class="meta-dl__term">Part of</dt>
                    <dd class="meta-dl__value">
                      <a
                        href={projectHref(project.parentRef.id)}
                        class="wrap-text"
                        dir="auto"
                      >
                        {project.parentRef.name}
                      </a>
                    </dd>
                  </div>
                )}

                {!project.parentRef && project.parentId && (
                  <div class="meta-dl__row">
                    <dt class="meta-dl__term">Part of</dt>
                    <dd class="meta-dl__value meta-dl__value--mono" dir="auto">
                      {project.parentId}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            {project.tags.length > 0 && (
              <section
                class="aside-card reveal-on-scroll"
                aria-labelledby="tags-heading"
              >
                <h2 id="tags-heading" class="aside-card__title">
                  <span class="ember-sq" aria-hidden="true" />
                  <span>Topics</span>
                </h2>
                <ul role="list" class="tag-list">
                  {project.tags.map((tag) => (
                    <li key={tag}>
                      <button
                        type="button"
                        class="tag-btn"
                        onClick={() => onSelectTag(tag)}
                        dir="auto"
                      >
                        {tag}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
}
