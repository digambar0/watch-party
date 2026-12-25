export type MemberRole = 'host' | 'guest';

export type PlaybackControlMode = 'host' | 'anyone';

export type VideoSourceType = 'YouTube' | 'Vimeo' | 'MP4' | 'HLS' | 'Iframe';

export interface Member {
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

export interface VideoQueueItem {
  id: string;
  title: string;
  sourceType: VideoSourceType;
  duration: string;
  addedBy: string;
  url: string;
}

export interface Room {
  id: string;
  name: string;
  inviteCode: string;
  hostId: string;
  playbackControl: PlaybackControlMode;
  members: Member[];
  nowPlaying: VideoQueueItem | null;
  queue: VideoQueueItem[];
}

export type ServerEvent =
  | { type: 'state:init'; rooms: Room[] }
  | { type: 'room:created'; room: Room }
  | { type: 'room:updated'; room: Room }
  | { type: 'video:loaded'; roomId: string; nowPlaying: VideoQueueItem | null; queue: VideoQueueItem[] }
  | { type: 'error'; message: string };

export type ClientEvent =
  | { type: 'state:request' }
  | { type: 'room:create'; name: string; hostName: string; playbackControl: PlaybackControlMode; inviteCode?: string }
  | { type: 'member:join'; roomId: string; name?: string }
  | { type: 'member:remove'; roomId: string; memberId: string }
  | { type: 'member:media'; roomId: string; memberId: string; isMuted?: boolean; hasVideo?: boolean; isScreenSharing?: boolean }
  | { type: 'video:set'; roomId: string; videoId: string }
  | { type: 'queue:add'; roomId: string; url: string; addedBy: string }
  | { type: 'queue:move'; roomId: string; index: number; direction: 'up' | 'down' }
  | { type: 'queue:remove'; roomId: string; videoId: string }
  | { type: 'queue:clear'; roomId: string };
