import type { StatusMeta } from '../data/types';

interface StatusBadgeProps {
  status: StatusMeta;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span class={`status-badge status-badge--${status.tone}`} dir="auto">
      <span class={`status-dot status-dot--${status.tone}`} aria-hidden="true" />
      <span>{status.label}</span>
    </span>
  );
}
