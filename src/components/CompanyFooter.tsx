import { useEffect, useMemo, useRef } from 'preact/hooks';
import { attachCursorSpotlight, splitWordmarkTokens } from '../data/motion';
import type { NormalizedCompany } from '../data/types';
import { ArrowUpIcon, ExternalLinkIcon, LinkKindIcon, MailIcon } from './Icons';

interface CompanyFooterProps {
  company: NormalizedCompany;
  totalProjects: number;
  readyCount: number;
  footerRef?: (el: HTMLElement | null) => void;
}

export function CompanyFooter({
  company,
  totalProjects,
  readyCount,
  footerRef,
}: CompanyFooterProps) {
  const elRef = useRef<HTMLElement>(null);
  const wordmark = useMemo(
    () => splitWordmarkTokens(company.name),
    [company.name]
  );

  const wordmarkSizeClass =
    company.name.length <= 6
      ? 'accent-footer__wordmark accent-footer__wordmark--mega'
      : company.name.length <= 14
        ? 'accent-footer__wordmark accent-footer__wordmark--large'
        : 'accent-footer__wordmark';

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    return attachCursorSpotlight(el, {
      ease: 0.12,
      exportNormalized: true,
    });
  }, []);

  const setRefs = (el: HTMLElement | null) => {
    elRef.current = el;
    footerRef?.(el);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0 });
    document.getElementById('main-heading')?.focus({ preventScroll: true });
  };

  return (
    <footer
      id="section-links"
      tabIndex={-1}
      class="accent-footer"
      data-footer-animate=""
      ref={setRefs}
    >
      <div class="accent-footer__spotlight" aria-hidden="true" />
      <div class="accent-footer__glint" aria-hidden="true" />
      {/* Ethiack-inspired 3D perspective wireframe corridor with scroll zoom + cursor parallax */}
      <div class="accent-footer__wireframe-stage" aria-hidden="true">
        <svg
          class="accent-footer__wireframe"
          viewBox="0 0 1200 520"
          preserveAspectRatio="none"
          fill="none"
        >
          {/* Nested receding perspective frames */}
          <rect x="110" y="55" width="980" height="410" stroke="rgba(11,12,14,0.16)" stroke-width="1" />
          <rect x="270" y="125" width="660" height="270" stroke="rgba(11,12,14,0.18)" stroke-width="1" />
          <rect x="410" y="185" width="380" height="150" stroke="rgba(11,12,14,0.2)" stroke-width="1" />
          <rect x="515" y="228" width="170" height="64" stroke="rgba(11,12,14,0.22)" stroke-width="1" />
          {/* Perspective diagonals & crosshair axes */}
          <line x1="0" y1="0" x2="515" y2="228" stroke="rgba(11,12,14,0.16)" stroke-width="1" />
          <line x1="1200" y1="0" x2="685" y2="228" stroke="rgba(11,12,14,0.16)" stroke-width="1" />
          <line x1="0" y1="520" x2="515" y2="292" stroke="rgba(11,12,14,0.16)" stroke-width="1" />
          <line x1="1200" y1="520" x2="685" y2="292" stroke="rgba(11,12,14,0.16)" stroke-width="1" />
          <line x1="600" y1="0" x2="600" y2="520" stroke="rgba(11,12,14,0.12)" stroke-width="1" />
          <line x1="0" y1="260" x2="1200" y2="260" stroke="rgba(11,12,14,0.12)" stroke-width="1" />
        </svg>
      </div>

      <div class="container">
        <div class="accent-footer__content">
          <p class="accent-footer__eyebrow">
            {totalProjects} {totalProjects === 1 ? 'project' : 'projects'}
            {readyCount > 0 ? ` · ${readyCount} ready to use today` : ''}
          </p>

          <div class="accent-footer__wordmark-stage">
            <p class={wordmarkSizeClass} dir="auto">
              <span class="visually-hidden">{company.name}</span>
              {wordmark.mode === 'chars' ? (
                <span class="accent-footer__wordmark-visual" aria-hidden="true">
                  {wordmark.words.map((wordToken, wordIndex) => (
                    <span
                      key={`${wordToken.word}-${wordIndex}`}
                      class={
                        wordToken.chars.length <= 12
                          ? 'wordmark-word wordmark-word--nowrap'
                          : 'wordmark-word'
                      }
                    >
                      {wordToken.chars.map((charToken) => (
                        <span
                          key={`${charToken.index}-${charToken.char}`}
                          class="wordmark-mask"
                        >
                          <span
                            class="wordmark-char"
                            data-ci={String(charToken.slot)}
                            style={
                              { '--char-i': String(charToken.index) } as Record<
                                string,
                                string
                              >
                            }
                          >
                            {charToken.char}
                          </span>
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              ) : (
                <span class="accent-footer__wordmark-visual" aria-hidden="true">
                  <span class="wordmark-mask wordmark-mask--whole">
                    <span class="wordmark-whole wrap-text">{company.name}</span>
                  </span>
                </span>
              )}
            </p>
          </div>

          {company.tagline && (
            <p class="accent-footer__tagline wrap-text" dir="auto">
              {company.tagline}
            </p>
          )}

          {company.links.length > 0 && (
            <ul
              role="list"
              class="accent-footer__actions"
              aria-label="Company links"
            >
              {company.links.map((link, index) => {
                const isFirst = index === 0;
                if (!link.isSafe || !link.href) {
                  return (
                    <li key={`${link.label}-${index}`}>
                      <span
                        class="split-btn split-btn--sm split-btn--outline-dark"
                        dir="auto"
                      >
                        <span class="split-btn__cap" aria-hidden="true">
                          <LinkKindIcon
                            kind={link.kind}
                            brand={link.brand}
                            size={14}
                          />
                        </span>
                        <span class="split-btn__label">{link.label}</span>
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
                      class={
                        isFirst
                          ? 'split-btn split-btn--sm split-btn--solid-dark'
                          : 'split-btn split-btn--sm split-btn--outline-dark'
                      }
                      dir="auto"
                    >
                      <span class="split-btn__cap" aria-hidden="true">
                        <LinkKindIcon
                          kind={link.kind}
                          brand={link.brand}
                          size={14}
                        />
                      </span>
                      <span class="split-btn__label">
                        <span class="wrap-text">{link.label}</span>
                        {!isMailto && (
                          <span style="margin-inline-start: 0.35rem; display: inline-flex;">
                            <ExternalLinkIcon size={12} />
                          </span>
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div class="accent-footer__bottom">
          <div class="accent-footer__meta">
            <span dir="auto">{company.name}</span>
            {company.email && (
              <>
                <span aria-hidden="true">·</span>
                <span class="accent-footer__email-wrap">
                  <MailIcon size={14} />
                  {company.emailHref ? (
                    <a
                      href={company.emailHref}
                      class="accent-footer__email wrap-text"
                    >
                      {company.email}
                    </a>
                  ) : (
                    <span class="wrap-text">{company.email}</span>
                  )}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            class="accent-footer__top-btn"
            onClick={scrollToTop}
            aria-label="Back to top"
          >
            <ArrowUpIcon size={14} />
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
