import type { ConnectionState } from '../hooks/useRoomSocket';

interface TopBarProps {
  connectionState: ConnectionState;
  onToggleWebrtc: () => void;
  onFocusJoin: () => void;
  onOpenCreate: () => void;
  onOpenQueue: () => void;
  queueCount: number;
}

export function TopBar({
  connectionState,
  onToggleWebrtc,
  onFocusJoin,
  onOpenCreate,
  onOpenQueue,
  queueCount,
}: TopBarProps) {
  const statusLabel =
    connectionState === 'live'
      ? 'Live'
      : connectionState === 'reconnecting'
        ? 'Reconnecting'
        : 'Connecting';

  const statusClasses =
    connectionState === 'live'
      ? 'bg-tertiary-container text-on-tertiary-container'
      : 'bg-surface-container text-on-surface-variant';

  const dotClasses = connectionState === 'live' ? 'bg-tertiary' : 'bg-outline';

  return (
    <header className="sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm shrink-0">
          <div className="w-9 h-9 rounded-sm bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              theaters
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-md text-on-surface whitespace-nowrap">
              PopcornSync
            </span>
            <span className="font-body text-body-sm text-on-surface-variant whitespace-nowrap">
              Phase 1 · Rooms &amp; Presence
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span
            role="status"
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm whitespace-nowrap shrink-0 ${statusClasses}`}
          >
            <span className={`w-2 h-2 rounded-full ${dotClasses}`} aria-hidden="true" />
            <span>{statusLabel}</span>
          </span>

          <button
            type="button"
            onClick={onOpenQueue}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              queue_music
            </span>
            <span>Queue</span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {queueCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleWebrtc}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              videocam
            </span>
            <span>Voice &amp; video</span>
          </button>

          <button
            type="button"
            onClick={onFocusJoin}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
          >
            <span>Join with code</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
          >
            <span>Create room</span>
          </button>
        </div>
      </div>
    </header>
  );
}
