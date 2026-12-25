import { FormEvent, useEffect, useState } from 'react';
import type { Room } from '../types/room';

interface VideoQueueDrawerProps {
  isOpen: boolean;
  room: Room;
  onClose: () => void;
  onAddVideo: (url: string) => void;
  onPlayNow: (videoId: string) => void;
  onMoveVideo: (index: number, direction: 'up' | 'down') => void;
  onRemoveVideo: (videoId: string) => void;
  onClearQueue: () => void;
}

function detectSourceType(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
  if (lower.includes('vimeo.com')) return 'Vimeo';
  if (lower.includes('.m3u8')) return 'HLS';
  if (lower.includes('.mp4') || lower.includes('.webm')) return 'MP4';
  return 'Iframe';
}

export function VideoQueueDrawer({
  isOpen,
  room,
  onClose,
  onAddVideo,
  onPlayNow,
  onMoveVideo,
  onRemoveVideo,
  onClearQueue,
}: VideoQueueDrawerProps) {
  const [urlInput, setUrlInput] = useState('');
  const [hint, setHint] = useState<{ text: string; tone: 'neutral' | 'success' | 'error' }>({
    text: 'Supports YouTube, Vimeo, MP4/WebM, and HLS (.m3u8)',
    tone: 'neutral',
  });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    setHint({
      text: 'Supports YouTube, Vimeo, MP4/WebM, and HLS (.m3u8)',
      tone: 'neutral',
    });
  }, [room.id]);

  if (!isOpen) return null;

  const totalQueued = (room.nowPlaying ? 1 : 0) + room.queue.length;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Invalid protocol');
      }
    } catch {
      setHint({
        text: 'Enter a valid http:// or https:// video URL.',
        tone: 'error',
      });
      return;
    }

    const sourceType = detectSourceType(trimmed);
    onAddVideo(trimmed);
    setUrlInput('');
    setHint({
      text: `Loaded ${sourceType} source for all room members.`,
      tone: 'success',
    });
  };

  const hintColor =
    hint.tone === 'error'
      ? 'text-error'
      : hint.tone === 'success'
        ? 'text-tertiary'
        : 'text-on-surface-variant';

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/40 flex justify-end animate-surface-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="queue-drawer-title"
        className="w-full max-w-md h-full bg-surface-container-lowest border-l border-outline-variant flex flex-col animate-drawer-in"
      >
        {/* Drawer Header */}
        <header className="px-gutter-lg py-gutter-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-sm shrink-0">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                queue_music
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-gutter-sm">
                <h2
                  id="queue-drawer-title"
                  className="font-headline text-headline-md text-on-surface truncate"
                >
                  Video queue
                </h2>
                <span
                  role="status"
                  className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0"
                >
                  {totalQueued} queued
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant truncate">
                {room.name} · {room.inviteCode}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close video queue drawer"
            className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Paste Video URL Form */}
        <section className="p-gutter-lg border-b border-outline-variant bg-surface-container-lowest shrink-0">
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-sm text-on-surface">Paste video URL</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  link
                </span>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://youtube.com/watch?v=dQw4w9WgXcQ"
                  required
                  className="w-full pl-9 pr-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
              <span className={`font-body text-body-sm ${hintColor}`}>{hint.text}</span>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_to_queue
              </span>
              <span>Add to queue</span>
            </button>
          </form>
        </section>

        {/* Queue Content */}
        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Now Playing Section */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">
                Now playing
              </h3>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-tertiary-container text-on-tertiary-container font-label text-label-sm"
              >
                <span className="w-2 h-2 rounded-full bg-tertiary" aria-hidden="true" />
                <span>Synced</span>
              </span>
            </div>

            {room.nowPlaying ? (
              <div className="p-gutter-md rounded-md bg-surface-variant border border-primary flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-lowest text-primary border border-primary font-label text-label-sm">
                    {room.nowPlaying.sourceType}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {room.nowPlaying.duration}
                  </span>
                </div>
                <h4 className="font-title text-title-md text-on-surface">
                  {room.nowPlaying.title}
                </h4>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Added by {room.nowPlaying.addedBy}
                </p>
              </div>
            ) : (
              <div className="p-gutter-md rounded-md bg-surface-container-low border border-dashed border-outline-variant text-center">
                <p className="font-body text-body-sm text-on-surface-variant">
                  Nothing playing yet. Paste a video URL above to start.
                </p>
              </div>
            )}
          </section>

          {/* Up Next Section */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">
                Up next
              </h3>
              {room.queue.length > 0 && (
                <button
                  type="button"
                  onClick={onClearQueue}
                  className="font-label text-label-sm text-on-surface-variant hover:text-error transition-colors duration-state-change ease-state-change"
                >
                  Clear list
                </button>
              )}
            </div>

            {room.queue.length === 0 ? (
              <div className="p-gutter-lg rounded-md bg-surface-container-low border border-dashed border-outline-variant text-center">
                <p className="font-body text-body-sm text-on-surface-variant">
                  Queue is empty. Paste a URL above to add the next video.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {room.queue.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <div className="flex items-center gap-gutter-xs">
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-on-surface">
                            {item.sourceType}
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                            {item.duration}
                          </span>
                        </div>
                        <span className="font-title text-title-md text-on-surface truncate">
                          {item.title}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          Added by {item.addedBy}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-gutter-xs pt-gutter-xs border-t border-outline-variant">
                      <button
                        type="button"
                        onClick={() => onPlayNow(item.id)}
                        className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-on-surface hover:bg-surface-container transition-colors duration-state-change ease-state-change"
                      >
                        <span
                          className="material-symbols-outlined text-[16px] text-primary"
                          aria-hidden="true"
                        >
                          play_arrow
                        </span>
                        <span>Play now</span>
                      </button>

                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => onMoveVideo(index, 'up')}
                          disabled={index === 0}
                          aria-label="Move up"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container disabled:opacity-40 transition-colors duration-state-change ease-state-change"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            arrow_upward
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveVideo(index, 'down')}
                          disabled={index === room.queue.length - 1}
                          aria-label="Move down"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container disabled:opacity-40 transition-colors duration-state-change ease-state-change"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            arrow_downward
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveVideo(item.id)}
                          aria-label="Remove from queue"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-surface-container-lowest border border-outline-variant text-error hover:bg-error-container transition-colors duration-state-change ease-state-change"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Drawer Footer */}
        <footer className="px-gutter-lg py-gutter-md bg-surface-container-low border-t border-outline-variant flex items-center justify-between gap-gutter-sm shrink-0">
          <span className="font-mono text-mono-sm text-on-surface-variant">
            Event: video:set → video:loaded
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Any member can queue
          </span>
        </footer>
      </aside>
    </div>
  );
}
