import type { ArenaBlock, StreamColumn } from '../types/arena';

const MIX_THUMB_MAX = 6;

export function slugsFromMixHash(hash: string): string[] {
  return hash
    .replace(/^#/, '')
    .split('&')
    .map((s) => decodeURIComponent(s.trim()))
    .filter(Boolean);
}

export function imageUrlFromBlock(block: ArenaBlock): string | null {
  return (
    block.image?.thumb?.url ||
    block.image?.display?.url ||
    block.image?.large?.url ||
    null
  );
}

function roundRobin(queues: string[][], max: number): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  let depth = 0;
  while (out.length < max) {
    let progressed = false;
    for (const q of queues) {
      if (depth >= q.length) continue;
      progressed = true;
      const url = q[depth];
      if (seen.has(url)) continue;
      seen.add(url);
      out.push(url);
      if (out.length >= max) return out;
    }
    if (!progressed) break;
    depth += 1;
  }
  return out;
}

/** Snapshot image URLs from currently open columns (round-robin). */
export function collectThumbsFromColumns(
  columns: StreamColumn[],
  max = MIX_THUMB_MAX,
): string[] {
  const queues = columns.map((col) => {
    const byId = new Map(col.channel.contents.map((b) => [b.id, b]));
    const urls: string[] = [];
    for (const id of col.blockOrder) {
      const block = byId.get(id);
      if (!block) continue;
      const url = imageUrlFromBlock(block);
      if (url) urls.push(url);
    }
    return urls;
  });
  return roundRobin(queues, max);
}
