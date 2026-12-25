import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_MEMBERS = 7;

const AVATARS = {
  maya: 'https://lh3.googleusercontent.com/aida/ALJJyrCLyCxypccnhe6yP8X_3R31fdIS3kqzPSgbYLXcxkJ47c8iS6NmBENvETUsvycpOnIOP3V-s3eGbkGCJVvRKPN_iJJEWh_josQSowEr_2h3MehHqMInet5luE1TR9CugN8RMmxPMDoVuvuuXAeD5lTtMvm8LMrBBPfnYBrztIswvdpt6icS-yYW7e_J8C8-WZJ8FuNUMGuBRakxZXT48_TBHpZfeJl_Ku7KDxK9iM1GTFwLne8',
  leo: 'https://lh3.googleusercontent.com/aida/ALJJyrDaGiWwdULOKIYkQ_e5i8hsbagMQ3wNZyAA_luD5NHRum6GfTGUP-jSjPWsUHrToEHOQHDIgGGeP52d2LmMcsHD-J_eLUOSkikpmTTFW0-3Bwp0x-nvjaGLsdOTT8y2z8zr_-o5T3IRhiZrRL5sjjbeR-TPtLB_FFK4K60512JrWEUF9E-kBv8CO_AIR0y_g0rgrvoHEkN9wQQrEFP-GBq1BH3ZwMHd9inpQi_QD5Am2v8kzw',
  priya: 'https://lh3.googleusercontent.com/aida/ALJJyrA3U9xLPUR7SrNKBumqNHzjsYLzTY5FIHVsMIUGg8TPEdQOguWsKAl05dZuxDCDlxJqqo0gK25VNRp00aY1IN8_bSrnh5Sz_FpEfrXWq5MbHKe-41pnMjHuMfJJvDv5EWEJEe3WCydiJvEV8tjpTA3qpF-dbFH_Pew3pS4c-kpMWyAzmW9KH_Bx-Ij45HfYslnZpLDt2Yn1u1VQeXuBd0ke1EDKyikqCB8mOEcobQT1tXPnr68',
  sam: 'https://lh3.googleusercontent.com/aida/ALJJyrAV0avkpLCQP3LnbJg6x_J4dbkFjGghyHHoXpPer44_Lnd0Av2uoQYO3LZFN04KlQklONLmgD0G8LQTsSqA-nZLYIECqCtyUuPWdYanHXME2a7Q-pgs7J4GB_gGIJKaVWUBLOHrqqdi6224IQnJVD8v1_5BWoultDictuuAgrXHGl1_IpmkM-viAbBzPe14OVcvDq8KIopt-5z6EC_Hrlt8PLBu1Wdt9pJSDxcWGagQ-bIdyg',
};

const SAMPLE_GUEST_NAMES = ['Jordan Lee', 'Nadia Vance', 'Devon Brooks', 'Tessa Kim', 'Marcus Hale', 'Rina Patel'];
const SAMPLE_GUEST_AVATARS = [AVATARS.leo, AVATARS.priya, AVATARS.sam, AVATARS.maya];

type MemberRole = 'host' | 'guest';
type PlaybackControlMode = 'host' | 'anyone';
type VideoSourceType = 'YouTube' | 'Vimeo' | 'MP4' | 'HLS' | 'Iframe';

interface Member {
  id: string;
  name: string;
  role: MemberRole;
  joinedAgo: string;
  joinedAt: number;
  avatar: string;
  isMuted?: boolean;
  hasVideo?: boolean;
  isScreenSharing?: boolean;
}

interface VideoQueueItem {
  id: string;
  title: string;
  sourceType: VideoSourceType;
  duration: string;
  addedBy: string;
  url: string;
}

interface Room {
  id: string;
  name: string;
  inviteCode: string;
  hostId: string;
  playbackControl: PlaybackControlMode;
  members: Member[];
  nowPlaying: VideoQueueItem | null;
  queue: VideoQueueItem[];
}

const now = Date.now();
const minsAgo = (m: number) => now - m * 60_000;

const rooms: Room[] = [
  {
    id: 'room-1',
    name: 'Weekend Screening',
    inviteCode: 'POP-918',
    hostId: 'u1',
    playbackControl: 'host',
    members: [
      { id: 'u1', name: 'Maya Chen', role: 'host', joinedAgo: '12m ago', joinedAt: minsAgo(12), avatar: AVATARS.maya, isMuted: false, hasVideo: true },
      { id: 'u2', name: 'Leo Morales', role: 'guest', joinedAgo: '8m ago', joinedAt: minsAgo(8), avatar: AVATARS.leo, isMuted: false, hasVideo: true },
      { id: 'u3', name: 'Priya Nair', role: 'guest', joinedAgo: '5m ago', joinedAt: minsAgo(5), avatar: AVATARS.priya, isMuted: true, hasVideo: false },
      { id: 'u4', name: 'Sam Okafor', role: 'guest', joinedAgo: '2m ago', joinedAt: minsAgo(2), avatar: AVATARS.sam, isMuted: false, hasVideo: false },
    ],
    nowPlaying: {
      id: 'v0',
      title: 'Studio Ghibli Lo-Fi & Rain Ambience',
      sourceType: 'YouTube',
      duration: '1:42:10',
      addedBy: 'Maya Chen (Host)',
      url: 'https://youtube.com/watch?v=lofi-rain',
    },
    queue: [
      {
        id: 'v1',
        title: 'Short Film: Paper Lanterns',
        sourceType: 'Vimeo',
        duration: '04:18',
        addedBy: 'Leo Morales',
        url: 'https://vimeo.com/84920112',
      },
      {
        id: 'v2',
        title: 'Friday_Highlights_1080p.mp4',
        sourceType: 'MP4',
        duration: '02:45',
        addedBy: 'Priya Nair',
        url: 'https://cdn.popcornsync.app/clips/friday.mp4',
      },
      {
        id: 'v3',
        title: 'Live Indie Showcase Stream',
        sourceType: 'HLS',
        duration: 'LIVE',
        addedBy: 'Sam Okafor',
        url: 'https://stream.popcornsync.app/indie/master.m3u8',
      },
    ],
  },
  {
    id: 'room-2',
    name: 'Anime Friday',
    inviteCode: 'ANI-402',
    hostId: 'u2',
    playbackControl: 'anyone',
    members: [
      { id: 'u2', name: 'Leo Morales', role: 'host', joinedAgo: '18m ago', joinedAt: minsAgo(18), avatar: AVATARS.leo, isMuted: false, hasVideo: true },
      { id: 'u1', name: 'Maya Chen', role: 'guest', joinedAgo: '14m ago', joinedAt: minsAgo(14), avatar: AVATARS.maya, isMuted: false, hasVideo: true },
      { id: 'u4', name: 'Sam Okafor', role: 'guest', joinedAgo: '9m ago', joinedAt: minsAgo(9), avatar: AVATARS.sam, isMuted: true, hasVideo: false },
      { id: 'u3', name: 'Priya Nair', role: 'guest', joinedAgo: '4m ago', joinedAt: minsAgo(4), avatar: AVATARS.priya, isMuted: false, hasVideo: false },
      { id: 'u5', name: 'Chloe Park', role: 'guest', joinedAgo: '1m ago', joinedAt: minsAgo(1), avatar: AVATARS.maya, isMuted: false, hasVideo: false },
    ],
    nowPlaying: {
      id: 'ani-0',
      title: 'Classic OVA Opening Collection (4K Remaster)',
      sourceType: 'YouTube',
      duration: '24:15',
      addedBy: 'Leo Morales (Host)',
      url: 'https://youtube.com/watch?v=classic-ova',
    },
    queue: [
      {
        id: 'ani-1',
        title: 'Sakuga Action Breakdown',
        sourceType: 'Vimeo',
        duration: '08:42',
        addedBy: 'Chloe Park',
        url: 'https://vimeo.com/71900241',
      },
    ],
  },
  {
    id: 'room-3',
    name: 'Indie Shorts',
    inviteCode: 'FRM-305',
    hostId: 'u3',
    playbackControl: 'host',
    members: [
      { id: 'u3', name: 'Priya Nair', role: 'host', joinedAgo: '6m ago', joinedAt: minsAgo(6), avatar: AVATARS.priya, isMuted: false, hasVideo: true },
      { id: 'u1', name: 'Maya Chen', role: 'guest', joinedAgo: '3m ago', joinedAt: minsAgo(3), avatar: AVATARS.maya, isMuted: false, hasVideo: true },
    ],
    nowPlaying: {
      id: 'ind-0',
      title: 'Harbor Fog — Festival Selection',
      sourceType: 'Vimeo',
      duration: '11:04',
      addedBy: 'Priya Nair (Host)',
      url: 'https://vimeo.com/55401288',
    },
    queue: [
      {
        id: 'ind-1',
        title: 'Rooftop Jazz Session',
        sourceType: 'HLS',
        duration: 'LIVE',
        addedBy: 'Maya Chen',
        url: 'https://stream.popcornsync.app/jazz/master.m3u8',
      },
    ],
  },
];

let guestCounter = 0;

function detectSourceType(url: string): VideoSourceType {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
  if (lower.includes('vimeo.com')) return 'Vimeo';
  if (lower.includes('.m3u8')) return 'HLS';
  if (lower.includes('.mp4') || lower.includes('.webm')) return 'MP4';
  return 'Iframe';
}

function extractTitle(url: string, sourceType: VideoSourceType): string {
  try {
    const parsed = new URL(url);
    const segment = parsed.pathname.split('/').filter(Boolean).pop() || parsed.hostname;
    const cleaned = decodeURIComponent(segment).replace(/[-_]/g, ' ');
    return `${sourceType} · ${cleaned.slice(0, 32)}`;
  } catch {
    return `${sourceType} Video`;
  }
}

function generateInviteCode(name: string): string {
  const prefix = (name || 'POP')
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, 'P');
  let candidate = `${prefix}-${Math.floor(100 + Math.random() * 899)}`;
  const existing = new Set(rooms.map((r) => r.inviteCode.toUpperCase()));
  let tries = 0;
  while (existing.has(candidate) && tries < 20) {
    candidate = `${prefix}-${Math.floor(100 + Math.random() * 899)}`;
    tries += 1;
  }
  return candidate;
}

function safeUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const broadcast = (payload: unknown) => {
    const data = JSON.stringify(payload);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  };

  const sendJson = (ws: WebSocket, payload: unknown) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  };

  const findRoom = (idOrCode: string) =>
    rooms.find(
      (r) =>
        r.id === idOrCode || r.inviteCode.toUpperCase() === idOrCode.trim().toUpperCase(),
    );

  // REST endpoints for initial fetch / fallback
  app.get('/api/rooms', (_req, res) => {
    res.json({ rooms });
  });

  app.get('/api/rooms/:idOrCode', (req, res) => {
    const room = findRoom(req.params.idOrCode);
    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }
    res.json({ room });
  });

  app.post('/api/rooms', (req, res) => {
    const name = String(req.body?.name ?? '').trim().slice(0, 60) || 'Movie Night';
    const hostName = String(req.body?.hostName ?? '').trim().slice(0, 40) || 'Alex Rivera';
    const playbackControl: PlaybackControlMode =
      req.body?.playbackControl === 'anyone' ? 'anyone' : 'host';
    const requestedCode = String(req.body?.inviteCode ?? '').trim().toUpperCase();
    const isCodeValid =
      /^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(requestedCode) &&
      !rooms.some((r) => r.inviteCode.toUpperCase() === requestedCode);
    const inviteCode = isCodeValid ? requestedCode : generateInviteCode(name);

    const hostId = `host-${Date.now()}`;
    const newRoom: Room = {
      id: `room-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      inviteCode,
      hostId,
      playbackControl,
      members: [
        {
          id: hostId,
          name: hostName,
          role: 'host',
          joinedAgo: 'just now',
          joinedAt: Date.now(),
          avatar: AVATARS.maya,
          isMuted: false,
          hasVideo: true,
        },
      ],
      nowPlaying: null,
      queue: [],
    };
    rooms.unshift(newRoom);
    broadcast({ type: 'room:created', room: newRoom });
    res.status(201).json({ room: newRoom });
  });

  wss.on('connection', (ws) => {
    sendJson(ws, { type: 'state:init', rooms });

    ws.on('message', (raw) => {
      let event: Record<string, unknown>;
      try {
        event = JSON.parse(String(raw));
      } catch {
        sendJson(ws, { type: 'error', message: 'Invalid JSON payload' });
        return;
      }

      switch (event.type) {
        case 'state:request': {
          sendJson(ws, { type: 'state:init', rooms });
          break;
        }

        case 'room:create': {
          const name = String(event.name ?? '').trim().slice(0, 60) || 'Movie Night';
          const hostName = String(event.hostName ?? '').trim().slice(0, 40) || 'Alex Rivera';
          const playbackControl: PlaybackControlMode =
            event.playbackControl === 'anyone' ? 'anyone' : 'host';
          const requestedCode = String(event.inviteCode ?? '').trim().toUpperCase();
          const isCodeValid =
            /^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(requestedCode) &&
            !rooms.some((r) => r.inviteCode.toUpperCase() === requestedCode);
          const inviteCode = isCodeValid ? requestedCode : generateInviteCode(name);

          const hostId = `host-${Date.now()}`;
          const newRoom: Room = {
            id: `room-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            name,
            inviteCode,
            hostId,
            playbackControl,
            members: [
              {
                id: hostId,
                name: hostName,
                role: 'host',
                joinedAgo: 'just now',
                joinedAt: Date.now(),
                avatar: AVATARS.maya,
                isMuted: false,
                hasVideo: true,
              },
            ],
            nowPlaying: null,
            queue: [],
          };
          rooms.unshift(newRoom);
          broadcast({ type: 'room:created', room: newRoom });
          break;
        }

        case 'member:join': {
          const room = findRoom(String(event.roomId ?? ''));
          if (!room) {
            sendJson(ws, { type: 'error', message: 'Room not found' });
            return;
          }
          if (room.members.length >= MAX_MEMBERS) {
            sendJson(ws, { type: 'error', message: 'Room is full (7 / 7)' });
            return;
          }
          const customName = String(event.name ?? '').trim().slice(0, 40);
          const idx = guestCounter % SAMPLE_GUEST_NAMES.length;
          const avatarIdx = guestCounter % SAMPLE_GUEST_AVATARS.length;
          guestCounter += 1;
          const member: Member = {
            id: `g-${Date.now()}-${guestCounter}`,
            name: customName || SAMPLE_GUEST_NAMES[idx],
            role: 'guest',
            joinedAgo: 'just now',
            joinedAt: Date.now(),
            avatar: SAMPLE_GUEST_AVATARS[avatarIdx],
            isMuted: false,
            hasVideo: false,
          };
          room.members.push(member);
          broadcast({ type: 'room:updated', room });
          break;
        }

        case 'member:remove': {
          const room = findRoom(String(event.roomId ?? ''));
          if (!room) return;
          const targetId = String(event.memberId ?? '');
          const target = room.members.find((m) => m.id === targetId);
          if (!target || target.role === 'host') return;
          room.members = room.members.filter((m) => m.id !== targetId);
          broadcast({ type: 'room:updated', room });
          break;
        }

        case 'member:media': {
          const room = findRoom(String(event.roomId ?? ''));
          if (!room) return;
          const member = room.members.find((m) => m.id === String(event.memberId ?? ''));
          if (!member) return;
          if (typeof event.isMuted === 'boolean') member.isMuted = event.isMuted;
          if (typeof event.hasVideo === 'boolean') member.hasVideo = event.hasVideo;
          if (typeof event.isScreenSharing === 'boolean') {
            member.isScreenSharing = event.isScreenSharing;
          }
          broadcast({ type: 'room:updated', room });
          break;
        }

        case 'video:set': {
          const room = findRoom(String(event.roomId ?? ''));
          if (!room) return;
          const videoId = String(event.videoId ?? '');
          const idx = room.queue.findIndex((item) => item.id === videoId);
          if (idx === -1) return;
          const [chosen] = room.queue.splice(idx, 1);
          room.nowPlaying = chosen;
          broadcast({
            type: 'video:loaded',
            roomId: room.id,
            nowPlaying: room.nowPlaying,
            queue: room.queue,
          });
          break;
        }

        case 'queue:add': {
          const room = findRoom(String(event.roomId ?? ''));
          if (!room) return;
          const validUrl = safeUrl(String(event.url ?? ''));
          if (!validUrl) {
            sendJson(ws, { type: 'error', message: 'Please enter a valid http(s) URL.' });
            return;
          }
          const sourceType = detectSourceType(validUrl);
          const addedBy = String(event.addedBy ?? '').trim().slice(0, 40) || 'Guest';
          const item: VideoQueueItem = {
            id: `v-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            title: extractTitle(validUrl, sourceType),
            sourceType,
            duration: sourceType === 'HLS' ? 'LIVE' : '03:30',
            addedBy,
            url: validUrl,
          };
          if (!room.nowPlaying) {
            room.nowPlaying = item;
          } else {
            room.queue.push(item);
          }
          broadcast({
            type: 'video:loaded',
            roomId: room.id,
            nowPlaying: room.nowPlaying,
            queue: room.queue,
          });
          break;
        }

        case 'queue:move': {
          const room = findRoom(String(event.roomId ?? ''));
          if (!room) return;
          const idx = Number(event.index);
          const direction = event.direction;
          if (!Number.isInteger(idx) || idx < 0 || idx >= room.queue.length) return;
          if (direction === 'up' && idx > 0) {
            const temp = room.queue[idx - 1];
            room.queue[idx - 1] = room.queue[idx];
            room.queue[idx] = temp;
          } else if (direction === 'down' && idx < room.queue.length - 1) {
            const temp = room.queue[idx + 1];
            room.queue[idx + 1] = room.queue[idx];
            room.queue[idx] = temp;
          }
          broadcast({
            type: 'video:loaded',
            roomId: room.id,
            nowPlaying: room.nowPlaying,
            queue: room.queue,
          });
          break;
        }

        case 'queue:remove': {
          const room = findRoom(String(event.roomId ?? ''));
          if (!room) return;
          const videoId = String(event.videoId ?? '');
          room.queue = room.queue.filter((item) => item.id !== videoId);
          broadcast({
            type: 'video:loaded',
            roomId: room.id,
            nowPlaying: room.nowPlaying,
            queue: room.queue,
          });
          break;
        }

        case 'queue:clear': {
          const room = findRoom(String(event.roomId ?? ''));
          if (!room) return;
          room.queue = [];
          broadcast({
            type: 'video:loaded',
            roomId: room.id,
            nowPlaying: room.nowPlaying,
            queue: room.queue,
          });
          break;
        }

        default:
          break;
      }
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`PopcornSync listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PopcornSync server:', err);
  process.exit(1);
});
