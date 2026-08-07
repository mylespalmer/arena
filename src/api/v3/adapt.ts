import type {
  ArenaBlock,
  ArenaChannel,
  ArenaChannelSummary,
  ArenaUser,
  BlockClass,
} from '../../types/arena';
import type { V3Channel, V3ContentItem, V3Owner, V3RichText } from './types';

function richHtml(value: V3RichText | string | null | undefined): string | null {
  if (value == null) return null;
  if (typeof value === 'string') return value;
  return value.html ?? value.markdown ?? value.plain ?? null;
}

function richPlain(value: V3RichText | string | null | undefined): string | null {
  if (value == null) return null;
  if (typeof value === 'string') return value;
  return value.plain ?? value.markdown ?? null;
}

function adaptOwner(owner: V3Owner | undefined | null): ArenaUser {
  if (!owner) {
    return { id: 0, slug: '', username: '' };
  }
  return {
    id: owner.id,
    slug: owner.slug,
    username: owner.name || owner.slug,
    avatar_image: owner.avatar
      ? { display: owner.avatar, thumb: owner.avatar }
      : undefined,
  };
}

/** Map v3 block type → legacy `class` string the UI branches on. */
export function adaptBlockClass(type: string | undefined): BlockClass {
  switch (type) {
    case 'Embed':
      return 'Media';
    case 'Image':
    case 'Text':
    case 'Link':
    case 'Attachment':
    case 'Channel':
    case 'Media':
      return type;
    default:
      return type || 'Block';
  }
}

export function adaptBlock(item: V3ContentItem): ArenaBlock {
  const klass = adaptBlockClass(item.type);
  const image = item.image
    ? {
        original: item.image.src ? { url: item.image.src } : undefined,
        thumb: item.image.small?.src
          ? { url: item.image.small.src }
          : item.image.square?.src
            ? { url: item.image.square.src }
            : undefined,
        display: item.image.medium?.src
          ? { url: item.image.medium.src }
          : item.image.large?.src
            ? { url: item.image.large.src }
            : item.image.src
              ? { url: item.image.src }
              : undefined,
        large: item.image.large?.src ? { url: item.image.large.src } : undefined,
      }
    : null;

  const block: ArenaBlock = {
    id: item.id,
    title: item.title ?? null,
    class: klass,
    base_class: item.base_type ?? undefined,
    content_html: richHtml(item.content) ?? undefined,
    content: richPlain(item.content) ?? undefined,
    description_html: richHtml(item.description) ?? undefined,
    image,
    source: item.source
      ? { url: item.source.url, title: item.source.title }
      : null,
    attachment: item.attachment
      ? {
          url: item.attachment.url,
          file_name: item.attachment.file_name,
          content_type: item.attachment.content_type,
        }
      : null,
    embed: item.embed
      ? { html: item.embed.html ?? null, url: item.embed.url ?? null }
      : null,
    user: item.user ? adaptOwner(item.user) : item.owner ? adaptOwner(item.owner) : undefined,
  };

  if (klass === 'Channel' || item.type === 'Channel') {
    block.slug = item.slug;
    block.length = item.counts?.contents ?? item.counts?.blocks;
    block.user = adaptOwner(item.owner ?? item.user);
    // Nested channel contents are not embedded in v3 list payloads — lazy-fetch elsewhere.
    block.contents = null;
  }

  return block;
}

export function adaptChannelSummary(channel: V3Channel): ArenaChannelSummary {
  return {
    id: channel.id,
    title: channel.title,
    slug: channel.slug,
    length: channel.counts?.contents ?? channel.counts?.blocks ?? 0,
    user: adaptOwner(channel.owner),
  };
}

export function adaptChannel(
  channel: V3Channel,
  contents: V3ContentItem[],
  connections: V3Channel[] = [],
): ArenaChannel {
  const summary = adaptChannelSummary(channel);
  return {
    ...summary,
    follower_count: undefined, // v3 exposes /followers; not on channel payload
    contents: contents.map(adaptBlock),
    channels: connections.map(adaptChannelSummary),
  };
}
