import { useState } from 'react';
import type { Room } from '../types/room';
import { Avatar } from './Avatar';

const MAX_MEMBERS = 7;

interface ActiveRoomPanelProps {
  room: Room;
  onAddGuest: () => void;
  onRemoveGuest: (memberId: string) => void;
  onCopyCode: (code: string) => void;
  onOpenQueue: () => void;
}

export function ActiveRoomPanel({
  room,
  onAddGuest,
  onRemoveGuest,
  onCopyCode,
  onOpenQueue,
}: ActiveRoomPanelProps) {
  const [linkCopied, setLinkCopied] = useState(false);

  const host = room.members.find((m) => m.role === 'host');
  const openSeats = Math.max(0, MAX_MEMBERS - room.members.length);
  const inviteLink = `https://popcornsync.app/room/${room.inviteCode}`;
  const isFull = openSeats === 0;
  const totalQueued = (room.nowPlaying ? 1 : 0) + room.queue.length;

  const handleCopyLink = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
    }
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 1500);
  };

  const handleCopyCodeClick = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(room.inviteCode).catch(() => {});
    }
    onCopyCode(room.inviteCode);
  };

  return (
    <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
      {/* Active Room Header & Invite Card */}
      <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                {room.name}
              </h1>
              <span
                role="status"
                className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0"
              >
                {room.members.length} / {MAX_MEMBERS}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant text-balance">
              Hosted by {host ? host.name : 'Host'} · Max {MAX_MEMBERS} members per room ·{' '}
              {room.playbackControl === 'host' ? 'Host playback control' : 'Anyone can control'}
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onAddGuest}
              disabled={isFull}
              className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 ${
                isFull ? 'opacity-50' : ''
              }`}
            >
              <span>Add guest</span>
            </button>
          </div>
        </div>

        {/* Invite Code & Shareable Link Strip */}
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center">
          <div className="md:col-span-4 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Invite code</span>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-code text-on-surface bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs rounded-sm tabular-nums">
                {room.inviteCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCodeClick}
                aria-label="Copy invite code"
                className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  content_copy
                </span>
              </button>
            </div>
          </div>

          <div className="md:col-span-8 flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
              <span className="font-label text-label-sm text-on-surface-variant">
                Shareable room link
              </span>
              <div className="px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface-variant truncate">
                {inviteLink}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {linkCopied ? 'check' : 'link'}
              </span>
              <span>{linkCopied ? 'Copied!' : 'Copy invite link'}</span>
            </button>
          </div>
        </div>

        {/* Integrated Now Playing Bar linking to the Video Queue Drawer */}
        <button
          type="button"
          onClick={onOpenQueue}
          className="w-full text-left bg-surface-container-low hover:bg-surface-variant/50 border border-outline-variant rounded-md px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <div className="flex items-center gap-gutter-sm min-w-0 flex-1">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-primary text-on-primary shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                play_arrow
              </span>
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-body text-body-sm text-on-surface-variant truncate">
                {room.nowPlaying
                  ? `Now playing · ${room.nowPlaying.sourceType} · ${room.nowPlaying.duration}`
                  : 'Video queue · Nothing playing yet'}
              </span>
              <span className="font-title text-title-md text-on-surface truncate">
                {room.nowPlaying
                  ? room.nowPlaying.title
                  : 'Add a YouTube, Vimeo, MP4, or HLS URL to start watching'}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-primary whitespace-nowrap shrink-0">
            <span>Manage queue ({totalQueued})</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              chevron_right
            </span>
          </span>
        </button>
      </article>

      {/* 7-Seat Member List */}
      <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">Members in room</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Real-time presence · Capped at {MAX_MEMBERS} members
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span
              className={`font-label text-label-sm tabular-nums ${
                isFull ? 'text-error' : 'text-tertiary'
              }`}
            >
              {isFull
                ? `Room full (${MAX_MEMBERS} / ${MAX_MEMBERS})`
                : `${openSeats} ${openSeats === 1 ? 'seat' : 'seats'} open`}
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          {room.members.map((member) => {
            const isHost = member.role === 'host';
            return (
              <div
                key={member.id}
                className="group flex items-center justify-between gap-gutter-md p-gutter-md rounded-md bg-surface-container-low border border-outline-variant"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div className="relative shrink-0">
                    <Avatar
                      src={member.avatar}
                      name={member.name}
                      className="w-10 h-10 rounded-full object-cover border border-outline-variant"
                    />
                    <span
                      role="status"
                      aria-label="Online"
                      className="absolute -bottom-0.5 -right-0.5 inline-block w-3 h-3 rounded-full bg-tertiary border border-surface-container-lowest"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface truncate">
                      {member.name}
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      Joined {member.joinedAgo}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-xs shrink-0">
                  {isHost ? (
                    <span
                      role="status"
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-surface-variant text-on-surface-variant border border-outline-variant font-label text-label-sm"
                    >
                      <span
                        className="material-symbols-outlined text-[14px] text-primary"
                        aria-hidden="true"
                      >
                        crown
                      </span>
                      <span>Host</span>
                    </span>
                  ) : (
                    <>
                      <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-lowest text-on-surface-variant border border-outline-variant font-label text-label-sm">
                        Guest
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveGuest(member.id)}
                        aria-label={`Remove ${member.name}`}
                        title={`Remove ${member.name}`}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-variant hover:text-error hover:bg-error-container opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-state-change ease-state-change"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          person_remove
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {Array.from({ length: openSeats }).map((_, idx) => {
            const seatNum = room.members.length + idx + 1;
            return (
              <div
                key={`open-${seatNum}`}
                className="flex items-center justify-between gap-gutter-md p-gutter-md rounded-md bg-surface border border-dashed border-outline-variant"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div className="w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      person_add
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-body text-body-md text-on-surface-variant truncate">
                      Open seat {seatNum} of {MAX_MEMBERS}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant truncate">
                      Waiting for friend with {room.inviteCode}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </article>
    </section>
  );
}
