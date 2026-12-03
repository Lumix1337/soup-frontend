import { useCursorSpotlight } from '../data/motion';
import type { NormalizedCompany, StatusCount } from '../data/types';
import { ExternalLinkIcon, LinkKindIcon, MailIcon } from './Icons';

interface OverviewBentoProps {
  company: NormalizedCompany;
  totalProjects: number;
  readyCount: number;
  statusCounts: StatusCount[];
  activeStatus: string;
  onSelectStatus: (statusRaw: string) => void;
  sectionRef?: (el: HTMLElement | null) => void;
}

export function OverviewBento({
  company,
  totalProjects,
  readyCount,
  statusCounts,
  activeStatus,
  onSelectStatus,
  sectionRef,
}: OverviewBentoProps) {
  const orbCardRef = useCursorSpotlight<HTMLButtonElement>({
    ease: 0.12,
    exportNormalized: true,
  });
  const darkCardRef = useCursorSpotlight<HTMLDivElement>({ ease: 0.15 });
  const aboutCardRef = useCursorSpotlight<HTMLDivElement>({ ease: 0.16 });

  const hasAboutSection =
    company.aboutParagraphs.length > 0 ||
    company.email !== null ||
    company.links.length > 0;

  return (
    <section
      id="section-overview"
      tabIndex={-1}
      class="bento-band"
      ref={sectionRef}
      aria-labelledby="ecosystem-heading"
    >
      <div class="container">
        <div class="bento-band__header reveal-on-scroll">
          <p class="bento-band__eyebrow">Availability at a glance</p>
          <h2 id="ecosystem-heading" class="bento-band__title">
            What you can use today.
          </h2>
          <p class="bento-band__sub">
            See which projects are ready to use right now, open for early
            testing, or still being built. Select any status to filter the list
            below.
          </p>
        </div>

        <div class="bento-grid">
          <button
            ref={orbCardRef}
            type="button"
            class="bento-orb-card reveal-on-scroll"
            aria-pressed={activeStatus === 'released'}
            onClick={() =>
              onSelectStatus(activeStatus === 'released' ? '' : 'released')
            }
          >
            <span class="bento-orb-card__orb" aria-hidden="true" />
            <span class="bento-orb-card__scanlines" aria-hidden="true" />

            <div class="bento-orb-card__top">
              <span class="bento-orb-card__label">
                <span class="status-dot status-dot--released" aria-hidden="true" />
                <span>Ready to use today</span>
              </span>
              <p class="bento-orb-card__hint">
                Finished projects you can download or start using right away
              </p>
            </div>

            <div class="bento-orb-card__bottom">
              <span class="bento-pixel-num">{readyCount}</span>
              <span class="bento-orb-card__cta">
                {activeStatus === 'released'
                  ? 'Showing ready →'
                  : 'Show ready →'}
              </span>
            </div>
          </button>

          <div ref={darkCardRef} class="bento-dark-card reveal-on-scroll">
            <div class="bento-dark-card__hero">
              <span class="bento-dark-card__num">{totalProjects}</span>
              <p class="bento-dark-card__caption">
                {totalProjects === 1 ? 'total project' : 'total projects'}
              </p>
            </div>

            <ul
              role="list"
              class="bento-status-pills"
              aria-label="Filter projects by availability"
            >
              <li>
                <button
                  type="button"
                  class="bento-status-btn"
                  aria-pressed={activeStatus === ''}
                  onClick={() => onSelectStatus('')}
                >
                  <span class="bento-status-btn__stack">
                    <span class="bento-status-btn__lead">
                      <span class="ember-sq" aria-hidden="true" />
                      <span>All projects</span>
                    </span>
                    <span class="bento-status-btn__note">Show everything</span>
                  </span>
                  <span class="bento-status-btn__count">{totalProjects}</span>
                </button>
              </li>

              {statusCounts.map((item) => (
                <li key={item.raw}>
                  <button
                    type="button"
                    class="bento-status-btn"
                    aria-pressed={activeStatus === item.raw}
                    onClick={() =>
                      onSelectStatus(activeStatus === item.raw ? '' : item.raw)
                    }
                    dir="auto"
                  >
                    <span class="bento-status-btn__stack">
                      <span class="bento-status-btn__lead">
                        <span
                          class={`status-dot status-dot--${item.tone}`}
                          aria-hidden="true"
                        />
                        <span class="wrap-text">{item.label}</span>
                      </span>
                      {item.availability !== item.label && (
                        <span class="bento-status-btn__note">
                          {item.availability}
                        </span>
                      )}
                    </span>
                    <span class="bento-status-btn__count">{item.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {hasAboutSection && (
            <div
              ref={aboutCardRef}
              class={
                company.links.length > 0 || company.email
                  ? 'bento-about-card bento-about-card--split reveal-on-scroll reveal-on-scroll--tall'
                  : 'bento-about-card reveal-on-scroll reveal-on-scroll--tall'
              }
            >
              <div>
                <h3 class="bento-about-card__heading">About the company</h3>
                {company.aboutParagraphs.length > 0 && (
                  <div class="bento-about-card__copy">
                    {company.aboutParagraphs.map((paragraph, index) => (
                      <p key={index} class="wrap-text" dir="auto">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {(company.email || company.links.length > 0) && (
                <div class="bento-about-card__links">
                  <h3 class="bento-about-card__heading">Contact &amp; links</h3>
                  {company.email && (
                    <div class="bento-email-row">
                      <MailIcon size={15} />
                      {company.emailHref ? (
                        <a href={company.emailHref} class="bento-email wrap-text">
                          {company.email}
                        </a>
                      ) : (
                        <span class="bento-email wrap-text">{company.email}</span>
                      )}
                    </div>
                  )}

                  {company.links.length > 0 && (
                    <ul role="list" class="invert-links-list" aria-label="Company links">
                      {company.links.map((link, index) => {
                        if (!link.isSafe || !link.href) {
                          return (
                            <li key={`${link.label}-${index}`}>
                              <span
                                class="invert-link invert-link--blocked"
                                dir="auto"
                              >
                                <LinkKindIcon
                                  kind={link.kind}
                                  brand={link.brand}
                                  size={15}
                                />
                                <span class="wrap-text">{link.label}</span>
                              </span>
                            </li>
                          );
                        }
                        const isMailto = link.href.startsWith('mailto:');
                        return (
                          <li key={`${link.label}-${index}`}>
                            <a
                              href={link.href}
                              target={isMailto ? undefined : '_blank'}
                              rel={isMailto ? undefined : 'noopener noreferrer'}
                              class="invert-link"
                              dir="auto"
                            >
                              <LinkKindIcon
                                kind={link.kind}
                                brand={link.brand}
                                size={15}
                              />
                              <span class="wrap-text">{link.label}</span>
                              {!isMailto && <ExternalLinkIcon size={12} />}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
