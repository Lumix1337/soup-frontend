import type { NormalizedLink } from '../data/types';
import { ExternalLinkIcon, LinkKindIcon } from './Icons';

interface SafeLinkProps {
  link: NormalizedLink;
  variant?: 'inline' | 'block';
}

export function SafeLink({ link, variant = 'inline' }: SafeLinkProps) {
  const className =
    variant === 'block' ? 'safe-link safe-link--block' : 'safe-link';

  if (!link.isSafe || !link.href) {
    return (
      <span class={`${className} safe-link--blocked`} dir="auto">
        <span class="safe-link__lead">
          <LinkKindIcon kind={link.kind} brand={link.brand} size={15} />
          <span class="wrap-text">{link.label}</span>
        </span>
      </span>
    );
  }

  const isMailto = link.href.startsWith('mailto:');

  return (
    <a
      href={link.href}
      class={className}
      target={isMailto ? undefined : '_blank'}
      rel={isMailto ? undefined : 'noopener noreferrer'}
      dir="auto"
    >
      <span class="safe-link__lead">
        <LinkKindIcon kind={link.kind} brand={link.brand} size={15} />
        <span class="wrap-text">{link.label}</span>
      </span>
      {!isMailto && <ExternalLinkIcon size={13} />}
    </a>
  );
}
