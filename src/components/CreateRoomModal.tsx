import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import type { PlaybackControlMode } from '../types/room';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateRoom: (payload: {
    name: string;
    hostName: string;
    playbackControl: PlaybackControlMode;
    inviteCode: string;
  }) => void;
}

function makeCode(roomName: string, seed: number): string {
  const prefix = (roomName || 'SUN')
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, 'P');
  return `${prefix}-${seed}`;
}

export function CreateRoomModal({ isOpen, onClose, onCreateRoom }: CreateRoomModalProps) {
  const [roomName, setRoomName] = useState('Sunday Movie Club');
  const [hostName, setHostName] = useState('Alex Rivera');
  const [playbackControl, setPlaybackControl] = useState<PlaybackControlMode>('host');
  const [codeDigits, setCodeDigits] = useState(482);
  const [codeCopied, setCodeCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setCodeDigits(Math.floor(100 + Math.random() * 899));
      setCodeCopied(false);
      setLinkCopied(false);
      window.setTimeout(() => nameInputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const previewCode = useMemo(() => makeCode(roomName.trim() || 'SUN', codeDigits), [roomName, codeDigits]);
  const previewLink = `https://popcornsync.app/room/${previewCode}`;
  const displayRoomName = roomName.trim() || 'Movie Night';

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onCreateRoom({
      name: displayRoomName,
      hostName: hostName.trim() || 'Alex Rivera',
      playbackControl,
      inviteCode: previewCode,
    });
    onClose();
  };

  const copyText = (text: string, setter: (v: boolean) => void) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setter(true);
    window.setTimeout(() => setter(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-gutter-md sm:p-gutter-lg animate-surface-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-modal-title"
        className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-md flex flex-col overflow-hidden animate-modal-in max-h-[92vh] overflow-y-auto"
      >
        {/* Modal Header */}
        <header className="px-gutter-lg py-gutter-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                theaters
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <h2
                id="create-modal-title"
                className="font-headline text-headline-md text-on-surface truncate"
              >
                Create room &amp; invite friends
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant truncate">
                Set up a watch party room and share the code (up to 7 members)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Modal Body */}
        <div className="p-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-lg">
          {/* Left: Create Room Form */}
          <form onSubmit={handleSubmit} className="md:col-span-7 flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-sm text-on-surface">Room name</span>
              <input
                ref={nameInputRef}
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="Sunday Movie Club"
                required
                maxLength={60}
                className="w-full px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-sm text-on-surface">Host display name</span>
              <input
                type="text"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="Alex Rivera"
                required
                maxLength={40}
                className="w-full px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            {/* Playback Control Setting */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface">Playback control</span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  aria-pressed={playbackControl === 'host'}
                  onClick={() => setPlaybackControl('host')}
                  className={
                    playbackControl === 'host'
                      ? 'px-gutter-md py-gutter-sm rounded-sm bg-surface-variant text-on-surface-variant border border-primary font-label text-label-sm flex items-center justify-center gap-gutter-xs transition-colors duration-state-change ease-state-change'
                      : 'px-gutter-md py-gutter-sm rounded-sm bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-sm flex items-center justify-center gap-gutter-xs hover:bg-surface-container transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span
                    className={`material-symbols-outlined text-[16px] ${
                      playbackControl === 'host' ? 'text-primary' : ''
                    }`}
                    aria-hidden="true"
                  >
                    crown
                  </span>
                  <span>Host only</span>
                </button>
                <button
                  type="button"
                  aria-pressed={playbackControl === 'anyone'}
                  onClick={() => setPlaybackControl('anyone')}
                  className={
                    playbackControl === 'anyone'
                      ? 'px-gutter-md py-gutter-sm rounded-sm bg-surface-variant text-on-surface-variant border border-primary font-label text-label-sm flex items-center justify-center gap-gutter-xs transition-colors duration-state-change ease-state-change'
                      : 'px-gutter-md py-gutter-sm rounded-sm bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-sm flex items-center justify-center gap-gutter-xs hover:bg-surface-container transition-colors duration-state-change ease-state-change'
                  }
                >
                  <span
                    className={`material-symbols-outlined text-[16px] ${
                      playbackControl === 'anyone' ? 'text-primary' : ''
                    }`}
                    aria-hidden="true"
                  >
                    group
                  </span>
                  <span>Anyone</span>
                </button>
              </div>
            </div>

            {/* Room Cap Info */}
            <div className="p-gutter-sm rounded-sm bg-surface-container-low border border-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
                  groups
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Room capacity
                </span>
              </div>
              <span
                role="status"
                className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container font-mono text-mono-sm tabular-nums"
              >
                Max 7
              </span>
            </div>

            <div className="pt-gutter-sm flex items-center gap-gutter-sm">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
              >
                <span>Create room</span>
              </button>
            </div>
          </form>

          {/* Right: Live Invite Card */}
          <aside className="md:col-span-5 bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-title text-title-md text-on-surface">Invite link</span>
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-tertiary-container text-on-tertiary-container font-label text-label-sm"
                >
                  <span className="w-2 h-2 rounded-full bg-tertiary" aria-hidden="true" />
                  <span>Ready</span>
                </span>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Room code</span>
                <div className="flex items-center justify-between gap-gutter-sm bg-surface-container-lowest border border-outline-variant rounded-sm px-gutter-md py-gutter-sm">
                  <span className="font-mono text-mono-code text-on-surface tabular-nums">
                    {previewCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(previewCode, setCodeCopied)}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    {codeCopied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Shareable URL
                </span>
                <div className="bg-surface-container-lowest border border-outline-variant rounded-sm px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant break-all">
                  {previewLink}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => copyText(previewLink, setLinkCopied)}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px] text-primary"
                  aria-hidden="true"
                >
                  {linkCopied ? 'check' : 'content_copy'}
                </span>
                <span>{linkCopied ? 'Copied!' : 'Copy invite link'}</span>
              </button>

              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                Friends join {displayRoomName} directly with code {previewCode}.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
