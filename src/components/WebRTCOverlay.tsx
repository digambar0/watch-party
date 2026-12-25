import { useState } from 'react';
import type { Room } from '../types/room';
import { Avatar } from './Avatar';

interface WebRTCOverlayProps {
  isOpen: boolean;
  room: Room;
  onClose: () => void;
}

export function WebRTCOverlay({ isOpen, room, onClose }: WebRTCOverlayProps) {
  const [minimized, setMinimized] = useState(false);
  const [localMicMuted, setLocalMicMuted] = useState(false);
  const [localCamOn, setLocalCamOn] = useState(true);
  const [localScreenSharing, setLocalScreenSharing] = useState(false);
  const [inCall, setInCall] = useState(true);

  if (!isOpen) return null;

  const activePeersCount = inCall ? room.members.length : Math.max(0, room.members.length - 1);

  return (
    <aside
      aria-label="WebRTC Voice and Video Chat"
      className="fixed bottom-gutter-md left-gutter-md right-gutter-md sm:left-auto sm:right-gutter-lg sm:bottom-gutter-lg sm:w-[392px] z-40 bg-surface-container-lowest border border-outline-variant rounded-md flex flex-col overflow-hidden"
    >
      {/* Overlay Header */}
      <header className="px-gutter-md py-gutter-sm bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${inCall ? 'bg-tertiary' : 'bg-outline'}`}
            aria-hidden="true"
          />
          <span className="font-title text-title-md text-on-surface truncate">
            Voice &amp; video
          </span>
          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0">
            {activePeersCount} {activePeersCount === 1 ? 'peer' : 'peers'}
          </span>
        </div>

        <div className="flex items-center gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={() => setMinimized((v) => !v)}
            aria-label={minimized ? 'Expand voice and video overlay' : 'Minimize voice and video overlay'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {minimized ? 'expand_less' : 'expand_more'}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice and video overlay"
            className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      </header>

      {/* Collapsible Body */}
      {!minimized && (
        <div className="p-gutter-md flex flex-col gap-gutter-md">
          {/* Peer Mesh Grid */}
          <div className="grid grid-cols-2 gap-gutter-sm max-h-[280px] overflow-y-auto">
            {!inCall ? (
              <div className="col-span-2 p-gutter-md rounded-md bg-surface-container-low border border-dashed border-outline-variant text-center flex flex-col items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-[22px] text-on-surface-variant"
                  aria-hidden="true"
                >
                  headset_off
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  You left the voice &amp; video mesh
                </span>
              </div>
            ) : (
              room.members.map((member, idx) => {
                const isSelf = idx === 0;
                const isSpeaking = isSelf && !localMicMuted;
                const isMuted = isSelf ? localMicMuted : Boolean(member.isMuted);
                const hasVideo = isSelf ? localCamOn : Boolean(member.hasVideo);
                const firstName = member.name.split(' ')[0];

                return (
                  <div
                    key={member.id}
                    className={`p-gutter-sm rounded-md bg-surface-container-low flex flex-col gap-gutter-xs ${
                      isSpeaking ? 'border border-primary' : 'border border-outline-variant'
                    }`}
                  >
                    {hasVideo ? (
                      <div className="relative w-full aspect-video rounded-sm overflow-hidden bg-surface-container border border-outline-variant">
                        <Avatar
                          src={member.avatar}
                          name={member.name}
                          className="w-full h-full object-cover"
                          fallbackTextClassName="text-headline-md"
                        />
                        {isSelf && localScreenSharing && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-sm bg-secondary text-on-secondary font-label text-label-sm">
                            Screen
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="w-full aspect-video rounded-sm bg-surface-container border border-outline-variant flex items-center justify-center">
                        <Avatar
                          src={member.avatar}
                          name={member.name}
                          className="w-10 h-10 rounded-full object-cover border border-outline-variant"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-label text-label-sm text-on-surface truncate">
                        {isSelf ? `${firstName} (You)` : firstName}
                      </span>
                      <span
                        className={`material-symbols-outlined text-[15px] ${
                          isMuted ? 'text-error' : 'text-tertiary'
                        }`}
                        aria-hidden="true"
                      >
                        {isMuted ? 'mic_off' : 'mic'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Call Controls Bar */}
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                aria-pressed={localMicMuted}
                aria-label={localMicMuted ? 'Unmute microphone' : 'Mute microphone'}
                onClick={() => setLocalMicMuted((v) => !v)}
                className={
                  localMicMuted
                    ? 'inline-flex items-center justify-center w-10 h-9 rounded-sm bg-error-container text-on-error-container border border-error transition-colors duration-state-change ease-state-change'
                    : 'inline-flex items-center justify-center w-10 h-9 rounded-sm bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container transition-colors duration-state-change ease-state-change'
                }
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {localMicMuted ? 'mic_off' : 'mic'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={localCamOn}
                aria-label={localCamOn ? 'Turn off camera' : 'Turn on camera'}
                onClick={() => setLocalCamOn((v) => !v)}
                className={
                  localCamOn
                    ? 'inline-flex items-center justify-center w-10 h-9 rounded-sm bg-surface-variant text-on-surface-variant border border-primary transition-colors duration-state-change ease-state-change'
                    : 'inline-flex items-center justify-center w-10 h-9 rounded-sm bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container transition-colors duration-state-change ease-state-change'
                }
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    localCamOn ? 'text-primary' : ''
                  }`}
                  aria-hidden="true"
                >
                  {localCamOn ? 'videocam' : 'videocam_off'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={localScreenSharing}
                aria-label={localScreenSharing ? 'Stop sharing screen' : 'Share screen'}
                onClick={() => setLocalScreenSharing((v) => !v)}
                className={
                  localScreenSharing
                    ? 'inline-flex items-center justify-center w-10 h-9 rounded-sm bg-secondary-container text-on-secondary-container border border-secondary transition-colors duration-state-change ease-state-change'
                    : 'inline-flex items-center justify-center w-10 h-9 rounded-sm bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container transition-colors duration-state-change ease-state-change'
                }
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  present_to_all
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setInCall((v) => !v)}
              className={
                inCall
                  ? 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm bg-error text-on-error font-label text-label-sm hover:opacity-90 transition-opacity duration-state-change ease-state-change whitespace-nowrap'
                  : 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap'
              }
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {inCall ? 'call_end' : 'call'}
              </span>
              <span>{inCall ? 'Leave call' : 'Rejoin call'}</span>
            </button>
          </div>

          {/* Mesh Signaling Status */}
          <div className="flex items-center justify-between gap-gutter-sm text-on-surface-variant">
            <span className="font-mono text-mono-sm">P2P Mesh · WS Signaling</span>
            <span
              className={`font-mono text-mono-sm ${inCall ? 'text-tertiary' : 'text-on-surface-variant'}`}
            >
              {inCall ? 'ICE Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
