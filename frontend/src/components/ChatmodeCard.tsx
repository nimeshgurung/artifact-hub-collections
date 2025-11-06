import type { ReactElement } from 'react';
import { forwardRef } from 'react';

import type { ChatmodeEntry } from '../types/chatmode';

interface ChatmodeCardProps {
  readonly chatmode: ChatmodeEntry;
  readonly isActive: boolean;
  readonly onFocus: () => void;
  readonly onClick?: () => void;
}

export const ChatmodeCard = forwardRef<HTMLDivElement, ChatmodeCardProps>(function ChatmodeCard(
  { chatmode, isActive, onFocus, onClick }: ChatmodeCardProps,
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
        <span>{sourceLabel}</span>
        <time dateTime={chatmode.updatedAt} className="chatmode-card__timestamp">
          Updated{' '}
          {new Date(chatmode.updatedAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </time>
      </footer>
    </article>
  );
});

