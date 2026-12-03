export function HeroBackdrop() {
  return (
    <div class="hero-backdrop" aria-hidden="true">
      <div class="hero-aurora" />
      <div class="hero-cursor-glow" />
      <div class="hero-cursor-grid" />
      <div class="hero-floor-parallax">
        <svg
          class="hero-floor"
          viewBox="0 0 1200 320"
          preserveAspectRatio="none"
          fill="none"
        >
          <line x1="0" y1="50" x2="1200" y2="50" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="0" y1="88" x2="1200" y2="88" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="0" y1="136" x2="1200" y2="136" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="0" y1="194" x2="1200" y2="194" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="0" y1="262" x2="1200" y2="262" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="600" y1="0" x2="600" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="560" y1="0" x2="430" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="640" y1="0" x2="770" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="520" y1="0" x2="240" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="680" y1="0" x2="960" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="480" y1="0" x2="20" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="720" y1="0" x2="1180" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="440" y1="0" x2="-220" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
          <line x1="760" y1="0" x2="1420" y2="320" stroke="var(--hero-grid)" stroke-width="1" />
        </svg>
      </div>
    </div>
  );
}
