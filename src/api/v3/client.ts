import type {
  V3Channel,
  V3ContentItem,
  V3Paginated,
  V3RateLimit,
} from './types';

export const V3_API = 'https://api.are.na/v3';

/** Last observed rate-limit headers (guest = 30/min unauthenticated). */
let lastRateLimit: V3RateLimit | null = null;

export function getLastV3RateLimit(): V3RateLimit | null {
  return lastRateLimit;
}

function readRateLimit(res: Response): V3RateLimit {
  const num = (name: string) => {
    const raw = res.headers.get(name);
    if (raw == null || raw === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };
  return {
    limit: num('x-ratelimit-limit'),
    remaining: num('x-ratelimit-remaining'),
    reset: num('x-ratelimit-reset'),
    tier: res.headers.get('x-ratelimit-tier'),
    window: num('x-ratelimit-window'),
  };
}

export class V3HttpError extends Error {
  status: number;
  url: string;
  body: unknown;
  rateLimit: V3RateLimit;

  constructor(status: number, url: string, body: unknown, rateLimit: V3RateLimit) {
    super(`Are.na v3 ${status}: ${url}`);
    this.name = 'V3HttpError';
    this.status = status;
    this.url = url;
    this.body = body;
    this.rateLimit = rateLimit;
  }
}

export async function v3GetJson<T>(
  path: string,
  init?: RequestInit,
): Promise<{ data: T; rateLimit: V3RateLimit }> {
  const url = path.startsWith('http') ? path : `${V3_API}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const rateLimit = readRateLimit(res);
  lastRateLimit = rateLimit;

  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    throw new V3HttpError(res.status, url, body, rateLimit);
  }

  return { data: body as T, rateLimit };
}

export async function v3Ping(): Promise<{ status: string }> {
  const { data } = await v3GetJson<{ status: string }>('/ping');
  return data;
}

/** Channel metadata only — contents are a separate endpoint. */
export async function v3FetchChannel(slugOrId: string): Promise<V3Channel> {
  const { data } = await v3GetJson<V3Channel>(
    `/channels/${encodeURIComponent(slugOrId)}`,
  );
  return data;
}

export async function v3FetchChannelContents(
  slugOrId: string,
  page = 1,
  per = 24,
): Promise<V3Paginated<V3ContentItem>> {
  const q = new URLSearchParams({
    page: String(page),
    per: String(Math.min(Math.max(per, 1), 100)),
  });
  const { data } = await v3GetJson<V3Paginated<V3ContentItem>>(
    `/channels/${encodeURIComponent(slugOrId)}/contents?${q}`,
  );
  return data;
}

/** Channels connected to this channel (related). */
export async function v3FetchChannelConnections(
  slugOrId: string,
  page = 1,
  per = 24,
): Promise<V3Paginated<V3Channel>> {
  const q = new URLSearchParams({
    page: String(page),
    per: String(Math.min(Math.max(per, 1), 100)),
  });
  const { data } = await v3GetJson<V3Paginated<V3Channel>>(
    `/channels/${encodeURIComponent(slugOrId)}/connections?${q}`,
  );
  return data;
}

export async function v3FetchBlock(id: number | string): Promise<V3ContentItem> {
  const { data } = await v3GetJson<V3ContentItem>(
    `/blocks/${encodeURIComponent(String(id))}`,
  );
  return data;
}

/**
 * Channels a block appears in. v3 uses /blocks/:id/connections
 * (v2 used /blocks/:id/channels).
 */
export async function v3FetchBlockConnections(
  id: number | string,
  page = 1,
  per = 24,
): Promise<V3Paginated<V3Channel>> {
  const q = new URLSearchParams({
    page: String(page),
    per: String(Math.min(Math.max(per, 1), 100)),
  });
  const { data } = await v3GetJson<V3Paginated<V3Channel>>(
    `/blocks/${encodeURIComponent(String(id))}/connections?${q}`,
  );
  return data;
}
