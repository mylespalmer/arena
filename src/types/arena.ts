export type BlockClass =
  | 'Image'
  | 'Text'
  | 'Link'
  | 'Media'
  | 'Attachment'
  | 'Channel'
  | string;

export type LayoutDensity = 'dense' | 'focus';

export interface ArenaImageSizes {
  display?: { url: string };
  thumb?: { url: string };
  large?: { url: string };
  original?: { url: string };
}

export interface ArenaUser {
  id: number;
  slug: string;
  username: string;
  avatar_image?: { thumb?: string; display?: string };
}

export interface ArenaSource {
  url?: string;
  title?: string;
}

export interface ArenaBlock {
  id: number;
  title: string | null;
  class: BlockClass;
  base_class?: string;
  content_html?: string | null;
  content?: string | null;
  description_html?: string | null;
  image?: ArenaImageSizes | null;
  source?: ArenaSource | null;
  attachment?: { url?: string; file_name?: string; content_type?: string } | null;
  embed?: { html?: string | null; url?: string | null } | null;
  /** Present when class === 'Channel' (nested channel connection) */
  slug?: string;
  length?: number;
  user?: ArenaUser;
  contents?: ArenaBlock[] | null;
  follower_count?: number;
}

export interface ArenaChannelSummary {
  id: number;
  title: string;
  slug: string;
  length: number;
  user: ArenaUser;
  contents?: ArenaBlock[] | null;
}

export interface ArenaChannel extends ArenaChannelSummary {
  follower_count?: number;
  contents: ArenaBlock[];
  channels?: ArenaChannelSummary[];
}

export interface ArenaSearchResponse {
  term: string;
  total_pages: number;
  current_page: number;
  per: number;
  length: number;
  channels: ArenaChannelSummary[];
}

export interface StreamColumn {
  slug: string;
  channel: ArenaChannel;
  blockOrder: number[];
}

export interface SavedMix {
  id: string;
  name: string;
  hash: string;
  savedAt: number;
  /** Snapshot / refreshed image URLs for homepage preview */
  thumbs?: string[];
}

/** Quiet starter links for empty state */
export const EXAMPLE_MIXES = [
  { label: 'false-science', hash: 'false-science' },
  { label: 'arena-influences', hash: 'arena-influences' },
] as const;

export const SAVED_MIXES_KEY = 'arena-saved-mixes';
