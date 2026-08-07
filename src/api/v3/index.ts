/**
 * Are.na v3 spike surface — not wired into the live app yet.
 * v2 (`../arena.ts`) remains the production client.
 */

export {
  V3_API,
  V3HttpError,
  getLastV3RateLimit,
  v3FetchBlock,
  v3FetchBlockConnections,
  v3FetchChannel,
  v3FetchChannelConnections,
  v3FetchChannelContents,
  v3GetJson,
  v3Ping,
} from './client';

export {
  adaptBlock,
  adaptBlockClass,
  adaptChannel,
  adaptChannelSummary,
} from './adapt';

export type * from './types';

import {
  v3FetchChannel,
  v3FetchChannelConnections,
  v3FetchChannelContents,
} from './client';
import { adaptChannel } from './adapt';
import type { ArenaChannel } from '../../types/arena';

/**
 * Spike-friendly channel load: metadata + first contents page (+ optional connections page).
 * Does NOT walk every page (that was the v2 anti-pattern / rate-limit burn).
 */
export async function v3FetchChannelPage(
  slugOrId: string,
  options: {
    page?: number;
    per?: number;
    withConnections?: boolean;
    connectionsPer?: number;
  } = {},
): Promise<{
  channel: ArenaChannel;
  hasMoreContents: boolean;
  contentsPage: number;
  contentsTotalPages: number;
}> {
  const page = options.page ?? 1;
  const per = options.per ?? 24;
  const meta = await v3FetchChannel(slugOrId);
  const contents = await v3FetchChannelContents(slugOrId, page, per);

  let connections: Awaited<ReturnType<typeof v3FetchChannelConnections>>['data'] =
    [];
  if (options.withConnections !== false) {
    try {
      const conn = await v3FetchChannelConnections(
        slugOrId,
        1,
        options.connectionsPer ?? 24,
      );
      connections = conn.data;
    } catch {
      connections = [];
    }
  }

  return {
    channel: adaptChannel(meta, contents.data, connections),
    hasMoreContents: contents.meta.has_more_pages,
    contentsPage: contents.meta.current_page,
    contentsTotalPages: contents.meta.total_pages,
  };
}
