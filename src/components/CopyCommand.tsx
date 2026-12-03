import { useEffect, useRef, useState } from 'preact/hooks';
import { CheckIcon, CopyIcon } from './Icons';

interface CopyCommandProps {
  command: string;
  onAnnounce: (message: string) => void;
}

export function CopyCommand({ command, onAnnounce }: CopyCommandProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(command);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = command;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      onAnnounce('Install command copied to clipboard.');
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } else {
      onAnnounce('Unable to copy automatically. You can select and copy the command manually.');
    }
  };

  return (
    <div class="install-box">
      <div class="install-box__header">
        <span class="install-box__title">
          <span class="ember-sq" aria-hidden="true" />
          <span>How to install (command line)</span>
        </span>
        <button
          type="button"
          class="copy-key"
          data-state={copied ? 'copied' : 'idle'}
          onClick={handleCopy}
          aria-label={copied ? 'Copied install command' : 'Copy install command'}
        >
          {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre class="install-box__pre">
        <span class="install-box__prompt" aria-hidden="true">$</span>
        <code dir="ltr">{command}</code>
      </pre>
    </div>
  );
}
