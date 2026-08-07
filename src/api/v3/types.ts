/**
 * Are.na API v3 — spike types (subset we actually consume).
 * Spec: https://api.are.na/v3/openapi.json
 * Docs: https://www.are.na/developers/all.md
 */

export interface V3RateLimit {
  limit: number | null;
  remaining?: number | null;
  reset: number | null;
  tier: string | null;
  window: number | null;
}

export interface V3PageMeta {
  current_page: number;
  next_page: number | null;
  prev_page: number | null;
  per_page: number;
  total_pages: number;
  total_count: number;
  has_more_pages: boolean;
}

export interface V3Paginated<T> {
  meta: V3PageMeta;
  data: T[];
}

export interface V3Owner {
  id: number;
  type?: string;
  name: string;
  slug: string;
  avatar?: string | null;
  initials?: string;
}

export interface V3ImageSize {
  src: string;
  src_2x?: string;
  width?: number;
  height?: number;
}

export interface V3Image {
  src?: string | null;
  alt_text?: string | null;
  width?: number;
  height?: number;
  content_type?: string;
  filename?: string;
  file_size?: number;
  small?: V3ImageSize;
  medium?: V3ImageSize;
  large?: V3ImageSize;
  square?: V3ImageSize;
}

export interface V3RichText {
  markdown?: string;
  html?: string;
  plain?: string;
}

export interface V3Source {
  url?: string;
  title?: string;
  provider?: { name?: string; url?: string };
}

export interface V3Embed {
  html?: string | null;
  url?: string | null;
  type?: string;
  title?: string;
  width?: number;
  height?: number;
  thumbnail_url?: string | null;
}

export interface V3Attachment {
  url?: string;
  file_name?: string;
  file_size?: number;
  content_type?: string;
}

/** Block or nested channel inside channel contents */
export interface V3ContentItem {
  id: number;
  type: string;
  base_type?: string | null;
  title?: string | null;
  created_at?: string;
  updated_at?: string;
  slug?: string;
  description?: V3RichText | string | null;
  content?: V3RichText | string | null;
  source?: V3Source | null;
  image?: V3Image | null;
  embed?: V3Embed | null;
  attachment?: V3Attachment | null;
  user?: V3Owner;
  owner?: V3Owner;
  counts?: {
    blocks?: number;
    channels?: number;
    contents?: number;
    collaborators?: number;
  };
  visibility?: string;
  state?: string;
}

export interface V3Channel {
  id: number;
  type: 'Channel' | string;
  slug: string;
  title: string;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
  visibility?: string;
  state?: string;
  owner: V3Owner;
  counts?: {
    blocks?: number;
    channels?: number;
    contents?: number;
    collaborators?: number;
  };
  _links?: Record<string, { href: string }>;
}
