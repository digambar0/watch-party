import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActiveRoomPanel } from './components/ActiveRoomPanel';
import { CreateRoomModal } from './components/CreateRoomModal';
import { type JoinFeedback, RoomSidebar } from './components/RoomSidebar';
import { TopBar } from './components/TopBar';
import { VideoQueueDrawer } from './components/VideoQueueDrawer';
import { WebRTCOverlay } from './components/WebRTCOverlay';
import { useRoomSocket } from './hooks/useRoomSocket';
import type { PlaybackControlMode, Room } from './types/room';

const DEFAULT_FEEDBACK: JoinFeedback = {
  text: 'Try POP-918, ANI-402, or FRM-305',
  tone: 'neutral',
};

export default function App() {
  const [activeRoomId, setActiveRoomId] = useState<string>('room-1');
  const [joinCode, setJoinCode] = useState('');
  const [joinFeedback, setJoinFeedback] = useState<JoinFeedback>(DEFAULT_FEEDBACK);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isWebrtcOpen, setIsWebrtcOpen] = useState(true);
  const [toastError, setToastError] = useState<string | null>(null);

  const joinInputRef = useRef<HTMLInputElement>(null);

  const handleRoomCreated = useCallback((room: Room) => {
    setActiveRoomId(room.id);
    setJoinFeedback({
      text: `Created ${room.name} (${room.inviteCode}).`,
      tone: 'success',
    });
  }, []);

  const handleSocketError = useCallback((message: string) => {
    setToastError(message);
    window.setTimeout(() => {
      setToastError((curr) => (curr === message ? null : curr));
    }, 3000);
  }, []);

  const { rooms, connectionState, isLoaded, sendEvent } = useRoomSocket({
    onRoomCreated: handleRoomCreated,
    onError: handleSocketError,
  });

  // Honor direct /room/CODE or ?room=CODE links on initial load
  const appliedUrlRoomRef = useRef(false);
  useEffect(() => {
    if (!isLoaded || appliedUrlRoomRef.current || rooms.length === 0) return;
    appliedUrlRoomRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const queryCode = params.get('room');
    const pathMatch = window.location.pathname.match(/\/room\/([A-Za-z0-9-]+)/);
    const targetCode = (queryCode || pathMatch?.[1] || '').trim().toUpperCase();
    if (!targetCode) return;
    const match = rooms.find((r) => r.inviteCode.toUpperCase() === targetCode);
    if (match) {
      setActiveRoomId(match.id);
    }
  }, [isLoaded, rooms]);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) || rooms[0] || null,
    [rooms, activeRoomId],
  );

  const queueCount = activeRoom
    ? (activeRoom.nowPlaying ? 1 : 0) + activeRoom.queue.length
    : 0;

  const handleJoinSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    const found = rooms.find((r) => r.inviteCode.toUpperCase() === code);
    if (!found) {
      setJoinFeedback({
        text: `No room found for code "${code || 'empty'}".`,
        tone: 'error',
      });
      return;
    }
    setActiveRoomId(found.id);
    setJoinCode('');
    setJoinFeedback({
      text: `Joined ${found.name} (${found.inviteCode}).`,
      tone: 'success',
    });
  };

  const handleCopyCode = (code: string) => {
    setJoinFeedback({
      text: `Copied code ${code} to clipboard.`,
      tone: 'neutral',
    });
  };

  const handleCreateRoom = (payload: {
    name: string;
    hostName: string;
    playbackControl: PlaybackControlMode;
    inviteCode: string;
  }) => {
    const sent = sendEvent({
      type: 'room:create',
      name: payload.name,
      hostName: payload.hostName,
      playbackControl: payload.playbackControl,
      inviteCode: payload.inviteCode,
    });
    if (!sent) {
      fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.room) handleRoomCreated(data.room);
        })
        .catch(() => handleSocketError('Unable to create room. Please retry.'));
    }
  };

  const handleAddGuest = () => {
    if (!activeRoom) return;
    sendEvent({ type: 'member:join', roomId: activeRoom.id });
  };

  const handleRemoveGuest = (memberId: string) => {
    if (!activeRoom) return;
    sendEvent({ type: 'member:remove', roomId: activeRoom.id, memberId });
  };

  const handleAddVideo = (url: string) => {
    if (!activeRoom) return;
    const host = activeRoom.members.find((m) => m.role === 'host');
    sendEvent({
      type: 'queue:add',
      roomId: activeRoom.id,
      url,
      addedBy: host ? `${host.name} (Host)` : 'Guest',
    });
  };

  const handlePlayNow = (videoId: string) => {
    if (!activeRoom) return;
    sendEvent({ type: 'video:set', roomId: activeRoom.id, videoId });
  };

  const handleMoveVideo = (index: number, direction: 'up' | 'down') => {
    if (!activeRoom) return;
    sendEvent({ type: 'queue:move', roomId: activeRoom.id, index, direction });
  };

  const handleRemoveVideo = (videoId: string) => {
    if (!activeRoom) return;
    sendEvent({ type: 'queue:remove', roomId: activeRoom.id, videoId });
  };

  const handleClearQueue = () => {
    if (!activeRoom) return;
    sendEvent({ type: 'queue:clear', roomId: activeRoom.id });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <TopBar
        connectionState={connectionState}
        onToggleWebrtc={() => setIsWebrtcOpen((v) => !v)}
        onFocusJoin={() => joinInputRef.current?.focus()}
        onOpenCreate={() => setIsCreateOpen(true)}
        onOpenQueue={() => setIsQueueOpen(true)}
        queueCount={queueCount}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg lg:py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <RoomSidebar
          rooms={rooms}
          activeRoomId={activeRoom?.id || ''}
          joinCode={joinCode}
          joinFeedback={joinFeedback}
          joinInputRef={joinInputRef}
          onJoinCodeChange={setJoinCode}
          onJoinSubmit={handleJoinSubmit}
          onSelectRoom={(id) => {
            setActiveRoomId(id);
            setJoinFeedback(DEFAULT_FEEDBACK);
          }}
        />

        {activeRoom ? (
          <ActiveRoomPanel
            room={activeRoom}
            onAddGuest={handleAddGuest}
            onRemoveGuest={handleRemoveGuest}
            onCopyCode={handleCopyCode}
            onOpenQueue={() => setIsQueueOpen(true)}
          />
        ) : (
          <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg">
            <p className="font-body text-body-md text-on-surface-variant">
              Loading watch party rooms...
            </p>
          </section>
        )}
      </main>

      {toastError && (
        <div
          role="alert"
          className="fixed top-20 right-gutter-lg z-50 px-gutter-md py-gutter-sm rounded-sm bg-error-container text-on-error-container border border-error font-label text-label-sm"
        >
          {toastError}
        </div>
      )}

      {activeRoom && (
        <WebRTCOverlay
          isOpen={isWebrtcOpen}
          room={activeRoom}
          onClose={() => setIsWebrtcOpen(false)}
        />
      )}

      <CreateRoomModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreateRoom={handleCreateRoom}
      />

      {activeRoom && (
        <VideoQueueDrawer
          isOpen={isQueueOpen}
          room={activeRoom}
          onClose={() => setIsQueueOpen(false)}
          onAddVideo={handleAddVideo}
          onPlayNow={handlePlayNow}
          onMoveVideo={handleMoveVideo}
          onRemoveVideo={handleRemoveVideo}
          onClearQueue={handleClearQueue}
        />
      )}
    </div>
  );
}
