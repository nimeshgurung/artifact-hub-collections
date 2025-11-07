import type { ReactElement } from 'react';
import { forwardRef } from 'react';

import type { ChatmodeEntry } from '../types/chatmode';

interface ChatmodeCardProps {
  readonly chatmode: ChatmodeEntry;
  readonly isActive: boolean;
  readonly onFocus: () => void;
  readonly onClick?: () => void;
  readonly resolvedPath?: string;
}

export const ChatmodeCard = forwardRef<HTMLDivElement, ChatmodeCardProps>(function ChatmodeCard(
  { chatmode, isActive, onFocus, onClick, resolvedPath }: ChatmodeCardProps,
  ref
): ReactElement {
  const className = isActive ? 'chatmode-card chatmode-card--active' : 'chatmode-card';
  const sourceLabel = (() => {
    if (chatmode.source.repository && chatmode.source.owner) {
      return `${chatmode.source.owner}/${chatmode.source.repository}`;
    }
    if (chatmode.source.repository) {
      return chatmode.source.repository;
    }
    if (chatmode.source.owner) {
      return chatmode.source.owner;
    }
    try {
      const url = new URL(chatmode.source.url);
      return url.hostname;
    } catch {
      return 'Source';
    }
  })();

  const getVSCodeInstallUrl = () => {
    if (!resolvedPath) {
      return '#';
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const absolutePath = resolvedPath.startsWith('http://') || resolvedPath.startsWith('https://') ? resolvedPath : `${origin}${resolvedPath}`;
    const encodedUrl = encodeURIComponent(absolutePath);

    return `https://vscode.dev/redirect?url=vscode%3Achat-mode%2Finstall%3Furl%3D${encodedUrl}`;
  };

  return (
    <article
      ref={ref}
      className={className}
      role="button"
      tabIndex={0}
      aria-selected={isActive}
      aria-haspopup="dialog"
      onFocus={onFocus}
      onClick={onClick}
      onKeyDown={(event) => {
        if (!onClick) {
          return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      }}
      aria-label={`${chatmode.name} chatmode card`}
    >
      <header className="chatmode-card__header">
        <h3>{chatmode.name}</h3>
      </header>

      <p className="chatmode-card__description">{chatmode.summary}</p>

      <ul className="chatmode-card__tags" aria-label="Tags">
        {chatmode.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>

      <footer className="chatmode-card__footer">
        <div className="chatmode-card__footer-info">
          <span>{sourceLabel}</span>
          <time dateTime={chatmode.updatedAt} className="chatmode-card__timestamp">
            Updated{' '}
            {new Date(chatmode.updatedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </time>
        </div>
        {resolvedPath && (
          <a
            href={getVSCodeInstallUrl()}
            target="_blank"
            rel="noreferrer"
            className="chatmode-card__install-button"
            onClick={(e) => {
              e.stopPropagation();
            }}
            aria-label="Install in VS Code"
          >
            <img
              src="https://img.shields.io/badge/Install-VS%20Code-007ACC?logo=visualstudiocode"
              alt="Install in VS Code"
            />
          </a>
        )}
      </footer>
    </article>
  );
});

