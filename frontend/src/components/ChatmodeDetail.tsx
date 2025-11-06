import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useCallback, useEffect, useMemo, type ReactElement } from 'react';
import { createPortal } from 'react-dom';

import type { ChatmodeEntry } from '../types/chatmode';

interface ChatmodeDetailProps {
  readonly chatmode: ChatmodeEntry | null;
  readonly content: string | null;
  readonly isLoading: boolean;
  readonly error: Error | null;
  readonly onRetry: () => void;
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly resolvedPath: string | null;
}

function encodeBase64(content: string): string {
  if (typeof window === 'undefined' || typeof window.btoa !== 'function') {
    throw new Error('Base64 encoding is not supported in this environment.');
  }
  const encoder = new TextEncoder();
  const bytes = encoder.encode(content);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return window.btoa(binary);
}

const ALLOWED_TAGS = [
  'a',
  'blockquote',
  'code',
  'em',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'li',
  'ol',
  'p',
  'pre',
  'strong',
  'table',
  'tbody',
  'td',
  'th',
  'thead',
  'tr',
  'ul'
];

const ALLOWED_ATTR = ['href', 'title', 'target', 'rel'];

export function ChatmodeDetail({
  chatmode,
  content,
  isLoading,
  error,
  onRetry,
  isOpen,
  onClose,
  resolvedPath
}: ChatmodeDetailProps): ReactElement | null {
  const installViaDownload = useCallback(async () => {
    if (!chatmode || !resolvedPath) {
      return;
    }

    const resolvedContent = content ?? (await fetch(resolvedPath).then((response) => response.text()));
    const blob = new Blob([resolvedContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${chatmode.id}.chatmode.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [chatmode, content, resolvedPath]);

  const copyInstallCommand = useCallback(async () => {
    if (!chatmode || typeof navigator.clipboard === 'undefined' || !resolvedPath) {
      return;
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const absolutePath = resolvedPath.startsWith('http://') || resolvedPath.startsWith('https://') ? resolvedPath : `${origin}${resolvedPath}`;
    const command = `mkdir -p .github/chatmodes && \
 curl -o .github/chatmodes/${chatmode.id}.chatmode.md \
   ${absolutePath}`;

    await navigator.clipboard.writeText(command);
  }, [chatmode, resolvedPath]);

  const openGitHubInstaller = useCallback(async () => {
    if (!chatmode || !resolvedPath) {
      return;
    }
    const resolvedContent = content ?? (await fetch(resolvedPath).then((response) => response.text()));
    const encodedContent = encodeBase64(resolvedContent);
    const branch = `add-chatmode-${chatmode.id}`;
    const filePath = `.github/chatmodes/${chatmode.id}.chatmode.md`;
    const message = `Add ${chatmode.name} chatmode`;

    const params = new URLSearchParams({
      filename: filePath,
      value: encodedContent,
      message,
      branch
    });

    window.open(`https://github.com/new?${params.toString()}`, '_blank');
  }, [chatmode, content, resolvedPath]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const renderedContent = useMemo(() => {
    if (!content) {
      return '<p>Chatmode content available on demand.</p>';
    }
    const html = marked.parse(content, { async: false });
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      RETURN_TRUSTED_TYPE: false
    });
  }, [content]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div className="chatmode-modal" role="presentation" onClick={onClose}>
      <div className="chatmode-modal__backdrop" />
      <div
        className="chatmode-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chatmode-detail-title"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <header className="chatmode-detail__header">
          <div>
            <h2 id="chatmode-detail-title">{chatmode?.name ?? 'Chatmode'}</h2>
            <p>{chatmode?.description ?? ''}</p>
          </div>
          <button type="button" className="chatmode-detail__close" onClick={onClose} aria-label="Close chatmode details">
            ×
          </button>
        </header>

        {isLoading ? (
          <section className="chatmode-detail__status" aria-live="polite">
            <p>Loading chatmode content…</p>
          </section>
        ) : error ? (
          <section className="chatmode-detail__status" aria-live="polite">
            <p role="alert">Failed to load chatmode content: {error.message}</p>
            <button type="button" onClick={onRetry} className="chatmode-detail__retry">
              Retry
            </button>
          </section>
        ) : (
          <div className="chatmode-detail__content" aria-label="Chatmode instructions">
            <div dangerouslySetInnerHTML={{ __html: renderedContent }} />
          </div>
        )}

        <div className="chatmode-detail__actions" role="group" aria-label="Chatmode installation options">
          <button
            type="button"
            onClick={() => {
              void installViaDownload();
            }}
            className="chatmode-detail__button"
          >
            Quick Download
          </button>
          <button
            type="button"
            onClick={() => {
              void copyInstallCommand();
            }}
            className="chatmode-detail__button"
          >
            Copy Install Command
          </button>
          <button
            type="button"
            onClick={() => {
              void openGitHubInstaller();
            }}
            className="chatmode-detail__button"
          >
            Install via GitHub
          </button>
          <a
            className="chatmode-detail__button chatmode-detail__button--link"
            href={resolvedPath ?? chatmode?.paths.chatmode}
            target="_blank"
            rel="noreferrer"
          >
            View Raw
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}

