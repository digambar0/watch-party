import { FormEvent, RefObject } from 'react';
import type { Room } from '../types/room';

const MAX_MEMBERS = 7;

export interface JoinFeedback {
  text: string;
  tone: 'neutral' | 'success' | 'error';
}

interface RoomSidebarProps {
  rooms: Room[];
  activeRoomId: string;
  joinCode: string;
  joinFeedback: JoinFeedback;
  joinInputRef: RefObject<HTMLInputElement | null>;
  onJoinCodeChange: (value: string) => void;
  onJoinSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onSelectRoom: (roomId: string) => void;
}

export function RoomSidebar({
  rooms,
  activeRoomId,
  joinCode,
  joinFeedback,
  joinInputRef,
  onJoinCodeChange,
  onJoinSubmit,
  onSelectRoom,
}: RoomSidebarProps) {
  const feedbackColor =
    joinFeedback.tone === 'error'
      ? 'text-error'
      : joinFeedback.tone === 'success'
        ? 'text-tertiary'
        : 'text-on-surface-variant';

  return (
    <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
      {/* Quick Join by Invite Code Card */}
      <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-on-surface">Join a room</h2>
          <p className="font-body text-body-sm text-on-surface-variant text-pretty">
            Enter an invite code from your host to take an open seat.
          </p>
        </header>

        <form onSubmit={onJoinSubmit} className="flex flex-col gap-gutter-sm">
          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-sm text-on-surface">Invite code</span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                confirmation_number
              </span>
              <input
                ref={joinInputRef}
                type="text"
                value={joinCode}
                onChange={(e) => onJoinCodeChange(e.target.value)}
                placeholder="POP-918"
                className="w-full pl-9 pr-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-code text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none uppercase"
              />
            </div>
            <span className={`font-body text-body-sm ${feedbackColor}`}>
              {joinFeedback.text}
            </span>
          </label>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-colors duration-state-change ease-state-change"
          >
            <span>Enter room</span>
          </button>
        </form>
      </article>

      {/* Active Rooms Directory */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Active rooms</h2>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {rooms.length} open
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {rooms.map((room) => {
            const isActive = room.id === activeRoomId;
            const host = room.members.find((m) => m.role === 'host');

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelectRoom(room.id)}
                className={
                  isActive
                    ? 'w-full text-left bg-surface-variant border border-primary rounded-md p-gutter-md flex flex-col gap-gutter-xs transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                    : 'w-full text-left bg-surface-container-low hover:bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary'
                }
              >
                <div className="flex items-center justify-between gap-gutter-sm w-full">
                  <span className="font-title text-title-md text-on-surface truncate">
                    {room.name}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
                    {room.members.length}/{MAX_MEMBERS}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant truncate">
                  Hosted by {host ? host.name : 'Host'} · {room.inviteCode}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
