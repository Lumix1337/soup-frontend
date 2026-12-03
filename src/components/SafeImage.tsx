import { useEffect, useState } from 'preact/hooks';

interface SafeImageProps {
  src: string | null;
  alt: string;
  size?: 'md' | 'lg';
}

type ImageStatus = 'loading' | 'loaded' | 'error';

export function SafeImage({ src, alt, size = 'md' }: SafeImageProps) {
  const [status, setStatus] = useState<ImageStatus>(src ? 'loading' : 'error');

  useEffect(() => {
    if (!src) {
      setStatus('error');
      return;
    }

    let cancelled = false;
    setStatus('loading');

    const probe = new Image();
    probe.onload = () => {
      if (!cancelled) {
        setStatus(probe.naturalWidth > 0 ? 'loaded' : 'error');
      }
    };
    probe.onerror = () => {
      if (!cancelled) {
        setStatus('error');
      }
    };
    probe.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!src || status !== 'loaded') {
    return null;
  }

  const dimension = size === 'lg' ? 72 : 48;

  return (
    <img
      src={src}
      alt={alt}
      width={dimension}
      height={dimension}
      decoding="async"
      class={size === 'lg' ? 'project-mark project-mark--lg' : 'project-mark'}
    />
  );
}
