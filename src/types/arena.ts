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

/** Curated starter mixes for empty state */
export const EXAMPLE_MIXES = [
  {
    label: 'False Science',
    hash: 'false-science',
    blurb: 'A link-heavy research rabbit hole',
  },
  {
    label: 'Influences duo',
    hash: 'false-science&arena-influences',
    blurb: 'Two channels side by side',
  },
] as const;
