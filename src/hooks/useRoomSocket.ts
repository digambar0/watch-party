import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClientEvent, Room, ServerEvent } from '../types/room';

export type ConnectionState = 'connecting' | 'live' | 'reconnecting';

interface UseRoomSocketOptions {
  onRoomCreated?: (room: Room) => void;
  onError?: (message: string) => void;
}

export function useRoomSocket(options: UseRoomSocketOptions = {}) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');
  const [isLoaded, setIsLoaded] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const unmountedRef = useRef(false);
  const callbacksRef = useRef(options);
  callbacksRef.current = options;

  const pendingCreatedIdsRef = useRef<Set<string>>(new Set());

  const applyServerEvent = useCallback((event: ServerEvent) => {
    switch (event.type) {
      case 'state:init': {
        setRooms(event.rooms);
        setIsLoaded(true);
        break;
      }
      case 'room:created': {
        setRooms((prev) => {
          if (prev.some((r) => r.id === event.room.id)) {
            return prev.map((r) => (r.id === event.room.id ? event.room : r));
          }
          return [event.room, ...prev];
        });
        if (pendingCreatedIdsRef.current.has(event.room.inviteCode.toUpperCase())) {
          pendingCreatedIdsRef.current.delete(event.room.inviteCode.toUpperCase());
          callbacksRef.current.onRoomCreated?.(event.room);
        }
        break;
      }
      case 'room:updated': {
        setRooms((prev) => {
          const exists = prev.some((r) => r.id === event.room.id);
          if (!exists) return [event.room, ...prev];
          return prev.map((r) => (r.id === event.room.id ? event.room : r));
        });
        break;
      }
      case 'video:loaded': {
        setRooms((prev) =>
          prev.map((r) =>
            r.id === event.roomId
              ? { ...r, nowPlaying: event.nowPlaying, queue: event.queue }
              : r,
          ),
        );
        break;
      }
      case 'error': {
        callbacksRef.current.onError?.(event.message);
        break;
      }
    }
  }, []);

  useEffect(() => {
    unmountedRef.current = false;

    // Fetch initial snapshot over HTTP immediately for fast first paint
    fetch('/api/rooms')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!unmountedRef.current && data?.rooms && Array.isArray(data.rooms)) {
          setRooms((prev) => (prev.length === 0 ? data.rooms : prev));
          setIsLoaded(true);
        }
      })
      .catch(() => {
        // WebSocket reconnect will sync state
      });

    const connect = () => {
      if (unmountedRef.current) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        if (unmountedRef.current) return;
        setConnectionState('live');
      };

      socket.onmessage = (msg) => {
        try {
          const parsed = JSON.parse(String(msg.data)) as ServerEvent;
          applyServerEvent(parsed);
        } catch {
          // Ignore malformed message
        }
      };

      socket.onclose = () => {
        if (unmountedRef.current) return;
        setConnectionState('reconnecting');
        reconnectTimerRef.current = window.setTimeout(connect, 1800);
      };

      socket.onerror = () => {
        socket.close();
      };
    };

    connect();

    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      wsRef.current?.close();
    };
  }, [applyServerEvent]);

  const sendEvent = useCallback((event: ClientEvent) => {
    if (event.type === 'room:create' && event.inviteCode) {
      pendingCreatedIdsRef.current.add(event.inviteCode.toUpperCase());
    }
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(event));
      return true;
    }
    return false;
  }, []);

  return {
    rooms,
    connectionState,
    isLoaded,
    sendEvent,
  };
}
