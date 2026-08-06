import type {
  ArenaChannel,
  ArenaChannelSummary,
  ArenaSearchResponse,
} from '../types/arena';

const API = 'https://api.are.na/v2';

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Are.na ${res.status}: ${url}`);
  }
  return res.json() as Promise<T>;
}

/** Load a channel by slug or numeric id, merging all content pages + connections. */
export async function fetchChannel(
  slugOrId: string,
  options: { withConnections?: boolean; maxPages?: number } = {},
): Promise<ArenaChannel> {
  const first = await getJson<
    ArenaChannel & { current_page?: number; total_pages?: number }
  >(`${API}/channels/${encodeURIComponent(slugOrId)}?page=1&per=100`);

  const totalPages = Math.min(first.total_pages ?? 1, options.maxPages ?? 20);
  const contents = [...(first.contents ?? [])];

  if (totalPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        getJson<ArenaChannel>(
          `${API}/channels/${encodeURIComponent(slugOrId)}?page=${i + 2}&per=100`,
        ),
      ),
    );
    for (const page of rest) {
      contents.push(...(page.contents ?? []));
    }
  }

  const channel: ArenaChannel = { ...first, contents };

  if (options.withConnections !== false) {
    try {
      const connections = await getJson<{ channels: ArenaChannelSummary[] }>(
        `${API}/channels/${encodeURIComponent(slugOrId)}/connections`,
      );
      channel.channels = connections.channels ?? [];
    } catch {
      channel.channels = [];
    }
  }

  return channel;
}

/** Lightweight preview for search result cards */
export async function fetchChannelPreview(
  slugOrId: string,
): Promise<ArenaChannelSummary> {
  return getJson<ArenaChannelSummary>(
    `${API}/channels/${encodeURIComponent(slugOrId)}?page=1&per=8`,
  );
}

export async function searchChannels(
  term: string,
  page = 1,
  per = 24,
): Promise<ArenaSearchResponse> {
  const data = await getJson<
    Partial<ArenaSearchResponse> & {
      channels?: ArenaSearchResponse['channels'];
    }
  >(
    `${API}/search/channels?q=${encodeURIComponent(term)}&page=${page}&per=${per}`,
  );
  return {
    term,
    channels: data.channels ?? [],
    total_pages: data.total_pages ?? 1,
    current_page: data.current_page ?? page,
    per: data.per ?? per,
    length: data.length ?? data.channels?.length ?? 0,
  };
}

export async function fetchBlock(id: number | string) {
  return getJson<import('../types/arena').ArenaBlock>(
    `${API}/blocks/${encodeURIComponent(String(id))}`,
  );
}

/** Channels this block appears in */
export async function fetchBlockChannels(
  id: number | string,
  page = 1,
  per = 24,
): Promise<{ channels: ArenaChannelSummary[]; total_pages?: number }> {
  const data = await getJson<{
    channels?: ArenaChannelSummary[];
    contents?: ArenaChannelSummary[];
    total_pages?: number;
  }>(
    `${API}/blocks/${encodeURIComponent(String(id))}/channels?page=${page}&per=${per}`,
  );
  return {
    channels: data.channels ?? data.contents ?? [],
    total_pages: data.total_pages,
  };
}
