import { fetchChannelPreview } from '../api/arena';
import type { ArenaBlock } from '../types/arena';
import { imageUrlFromBlock } from './mixThumbs';

const PREVIEW_MAX = 6;
const cache = new Map<string, string[]>();
const inflight = new Map<string, Promise<string[]>>();

export function thumbsFromContents(contents: ArenaBlock[] | null | undefined): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();
  for (const block of contents ?? []) {
    const url = imageUrlFromBlock(block);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
    if (urls.length >= PREVIEW_MAX) break;
  }
  return urls;
}

/** Cached lightweight preview thumbs for a nested Channel block. */
export function loadChannelBlockThumbs(slugOrId: string): Promise<string[]> {
  const key = slugOrId.trim();
  if (!key) return Promise.resolve([]);
  const hit = cache.get(key);
  if (hit) return Promise.resolve(hit);
  const pending = inflight.get(key);
  if (pending) return pending;

  const request = fetchChannelPreview(key)
    .then((channel) => {
      const thumbs = thumbsFromContents(channel.contents);
      cache.set(key, thumbs);
      return thumbs;
    })
    .catch(() => {
      cache.set(key, []);
      return [] as string[];
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, request);
  return request;
}
