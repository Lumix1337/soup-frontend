import { useCursorSpotlight } from '../data/motion';
import type { NormalizedProject } from '../data/types';
import { projectHref } from '../data/router';
import { ArrowRightIcon } from './Icons';
import { SafeImage } from './SafeImage';
import { StatusBadge } from './StatusBadge';

interface ShowcaseCardProps {
  project: NormalizedProject;
  activeTag: string;
  onSelectTag: (tag: string) => void;
}

const MAX_SHOWCASE_HIGHLIGHTS = 3;
const MAX_SHOWCASE_FEATURES = 3;
const MAX_SHOWCASE_TAGS = 6;

export function ShowcaseCard({
  project,
  activeTag,
  onSelectTag,
}: ShowcaseCardProps) {
  const bodyRef = useCursorSpotlight<HTMLDivElement>({ ease: 0.15 });
  const detailUrl = projectHref(project.id);
  const visibleHighlights = project.highlights.slice(0, MAX_SHOWCASE_HIGHLIGHTS);
  const visibleFeatures =
    visibleHighlights.length === 0
      ? project.features.slice(0, MAX_SHOWCASE_FEATURES)
      : [];
  const remainingFeatureCount =
    visibleHighlights.length === 0
      ? project.features.length - visibleFeatures.length
      : 0;
  const visibleTags = project.tags.slice(0, MAX_SHOWCASE_TAGS);
  const remainingTagCount = project.tags.length - visibleTags.length;

  return (
    <li>
      <article class="showcase reveal-on-scroll reveal-on-scroll--tall">
        <div class="showcase__bar">
          <div class="pcard__head-meta">
            <StatusBadge status={project.status} />
            {project.statusNote && (
              <span class="project-card__status-note" dir="auto">
                {project.statusNote}
              </span>
            )}
            <span class="meta-chip meta-chip--featured">Featured</span>
            {project.category && (
              <span class="meta-chip" dir="auto">
                {project.category}
              </span>
            )}
          </div>

          <a
            href={detailUrl}
            class="pcard__arrow-cap"
            aria-label={`Read full details for ${project.name}`}
          >
            <ArrowRightIcon size={16} />
          </a>
        </div>

        <div ref={bodyRef} class="showcase__body">
          <div class="showcase__main">
            <div class="project-card__header">
              <SafeImage
                src={project.image}
                alt={`${project.name} mark`}
                size="lg"
              />
              <div class="project-card__title-block">
                <h3 class="showcase__title wrap-text" dir="auto">
                  <a href={detailUrl} class="project-card__title-link">
                    {project.name}
                  </a>
                </h3>
                {project.tagline && (
                  <p class="showcase__tagline wrap-text" dir="auto">
                    {project.tagline}
                  </p>
                )}
              </div>
            </div>

            {project.parentRef && (
              <div class="project-card__parent">
                <span>Part of</span>
                <a
                  href={projectHref(project.parentRef.id)}
                  class="wrap-text"
                  dir="auto"
                >
                  {project.parentRef.name}
                </a>
              </div>
            )}

            {project.summary && (
              <div class="project-card__what">
                <span class="project-card__what-label">What it does</span>
                <p class="project-card__summary wrap-text" dir="auto">
                  {project.summary}
                </p>
              </div>
            )}

            {project.audience && (
              <div class="project-card__audience">
                <span class="project-card__audience-label">Who it is for</span>
                <span class="wrap-text" dir="auto">
                  {project.audience}
                </span>
              </div>
            )}
          </div>

          <div class="showcase__side">
            {visibleHighlights.length > 0 && (
              <ul
                role="list"
                class="showcase__metrics"
                aria-label="Key figures"
              >
                {visibleHighlights.map((item, idx) => (
                  <li key={idx} class="showcase__metric">
                    {item.value && (
                      <span class="showcase__metric-val wrap-text" dir="auto">
                        {item.value}
                      </span>
                    )}
                    {item.label && (
                      <span class="showcase__metric-lbl wrap-text" dir="auto">
                        {item.label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {visibleFeatures.length > 0 && (
              <div class="card-features-block">
                <p class="card-features-block__label">What is inside</p>
                <ul
                  role="list"
                  class="card-features-list"
                  aria-label="Key capabilities"
                >
                  {visibleFeatures.map((feature, idx) => (
                    <li key={idx} class="card-feature-item">
                      <span class="card-feature-item__num" aria-hidden="true">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div class="card-feature-item__copy">
                        {feature.title && (
                          <span
                            class="card-feature-item__title wrap-text"
                            dir="auto"
                          >
                            {feature.title}
                          </span>
                        )}
                        {feature.text && (
                          <span
                            class="card-feature-item__text wrap-text"
                            dir="auto"
                          >
                            {feature.text}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                {remainingFeatureCount > 0 && (
                  <p class="card-features-block__more">
                    +{remainingFeatureCount} more inside full details
                  </p>
                )}
              </div>
            )}

            <div class="showcase__actions">
              {visibleTags.length > 0 && (
                <ul role="list" class="tag-list" aria-label="Tags">
                  {visibleTags.map((tag) => (
                    <li key={tag}>
                      <button
                        type="button"
                        class="tag-btn"
                        aria-pressed={activeTag === tag}
                        onClick={() =>
                          onSelectTag(activeTag === tag ? '' : tag)
                        }
                        dir="auto"
                      >
                        {tag}
                      </button>
                    </li>
                  ))}
                  {remainingTagCount > 0 && (
                    <li>
                      <span class="tag-chip">+{remainingTagCount} more</span>
                    </li>
                  )}
                </ul>
              )}

              <a href={detailUrl} class="split-btn split-btn--sm">
                <span class="split-btn__cap" aria-hidden="true">
                  <ArrowRightIcon size={14} />
                </span>
                <span class="split-btn__label">
                  Read full details
                  <span class="visually-hidden"> for {project.name}</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
