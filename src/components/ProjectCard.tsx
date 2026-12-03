import { useCursorSpotlight } from '../data/motion';
import type { NormalizedProject } from '../data/types';
import { projectHref } from '../data/router';
import { ArrowRightIcon } from './Icons';
import { SafeImage } from './SafeImage';
import { StatusBadge } from './StatusBadge';

interface ProjectCardProps {
  project: NormalizedProject;
  activeTag: string;
  onSelectTag: (tag: string) => void;
}

const MAX_CARD_HIGHLIGHTS = 3;
const MAX_CARD_FEATURES = 3;
const MAX_CARD_TAGS = 6;

export function ProjectCard({
  project,
  activeTag,
  onSelectTag,
}: ProjectCardProps) {
  const bodyRef = useCursorSpotlight<HTMLDivElement>({ ease: 0.16 });
  const detailUrl = projectHref(project.id);
  const visibleHighlights = project.highlights.slice(0, MAX_CARD_HIGHLIGHTS);
  const visibleFeatures =
    visibleHighlights.length === 0
      ? project.features.slice(0, MAX_CARD_FEATURES)
      : [];
  const remainingFeatureCount =
    visibleHighlights.length === 0
      ? project.features.length - visibleFeatures.length
      : 0;
  const visibleTags = project.tags.slice(0, MAX_CARD_TAGS);
  const remainingTagCount = project.tags.length - visibleTags.length;

  return (
    <li class="project-grid__item">
      <article
        class={
          project.featured
            ? 'pcard pcard--featured reveal-on-scroll'
            : 'pcard reveal-on-scroll'
        }
      >
        <div class="pcard__head">
          <div class="pcard__head-meta">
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

          <a
            href={detailUrl}
            class="pcard__arrow-cap"
            aria-label={`Read full details for ${project.name}`}
          >
            <ArrowRightIcon size={15} />
          </a>
        </div>

        <div ref={bodyRef} class="pcard__body">
          <div class="project-card__header">
            <SafeImage
              src={project.image}
              alt={`${project.name} mark`}
              size="md"
            />
            <div class="project-card__title-block">
              <h3 class="project-card__title wrap-text" dir="auto">
                <a href={detailUrl} class="project-card__title-link">
                  {project.name}
                </a>
              </h3>
              {project.tagline && (
                <p class="project-card__tagline wrap-text" dir="auto">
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

          {visibleHighlights.length > 0 && (
            <ul role="list" class="project-card__highlights" aria-label="Key figures">
              {visibleHighlights.map((item, hIndex) => (
                <li key={hIndex} class="project-card__highlight-item">
                  {item.value && (
                    <span class="project-card__highlight-value wrap-text" dir="auto">
                      {item.value}
                    </span>
                  )}
                  {item.label && (
                    <span class="project-card__highlight-label wrap-text" dir="auto">
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}

          {visibleFeatures.length > 0 && (
            <div class="card-features-block card-features-block--compact">
              <p class="card-features-block__label">Key parts</p>
              <ul
                role="list"
                class="card-features-pills"
                aria-label="Key capabilities"
              >
                {visibleFeatures.map((feature, fIndex) => (
                  <li key={fIndex} class="card-feature-tile">
                    {feature.title && (
                      <span class="card-feature-tile__title wrap-text" dir="auto">
                        {feature.title}
                      </span>
                    )}
                    {feature.text && (
                      <span class="card-feature-tile__text wrap-text" dir="auto">
                        {feature.text}
                      </span>
                    )}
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

          <div class="project-card__footer">
            {visibleTags.length > 0 && (
              <ul role="list" class="tag-list" aria-label="Tags">
                {visibleTags.map((tag) => (
                  <li key={tag}>
                    <button
                      type="button"
                      class="tag-btn"
                      aria-pressed={activeTag === tag}
                      onClick={() => onSelectTag(activeTag === tag ? '' : tag)}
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

            <a href={detailUrl} class="card-cta">
              <span>
                Read full details
                <span class="visually-hidden"> for {project.name}</span>
              </span>
              <ArrowRightIcon size={14} className="card-cta__arrow" />
            </a>
          </div>
        </div>
      </article>
    </li>
  );
}
