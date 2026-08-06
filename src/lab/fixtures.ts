import type {
  ArenaBlock,
  ArenaChannel,
  ArenaChannelSummary,
  ArenaSearchResponse,
  StreamColumn,
} from '../types/arena';

const user = {
  id: 1,
  slug: 'demo-user',
  username: 'demo',
};

const img = (seed: string) =>
  `https://placehold.co/640x480/221351/e6e6e6?text=${encodeURIComponent(seed)}`;

export const fixtureBlocks: ArenaBlock[] = [
  {
    id: 101,
    title: 'Sample image',
    class: 'Image',
    image: {
      display: { url: img('Image') },
      thumb: { url: img('Image') },
    },
  },
  {
    id: 102,
    title: null,
    class: 'Text',
    content_html: '<p>A short text block. Click opens detail.</p>',
    content: 'A short text block. Click opens detail.',
  },
  {
    id: 103,
    title: 'Interesting link',
    class: 'Link',
    source: { url: 'https://www.are.na' },
    image: {
      display: { url: img('Link') },
      thumb: { url: img('Link') },
    },
  },
  {
    id: 104,
    title: 'Media item',
    class: 'Media',
    source: { url: 'https://www.are.na' },
    image: { display: { url: img('Media') } },
  },
  {
    id: 105,
    title: 'notes.pdf',
    class: 'Attachment',
    attachment: {
      file_name: 'notes.pdf',
      url: 'https://www.are.na',
      content_type: 'application/pdf',
    },
  },
];

export const fixtureChannel: ArenaChannel = {
  id: 9001,
  title: 'Demo Channel',
  slug: 'demo-channel',
  length: fixtureBlocks.length,
  follower_count: 12,
  user,
  contents: fixtureBlocks,
  channels: [
    {
      id: 9002,
      title: 'Related One',
      slug: 'related-one',
      length: 4,
      user,
    },
    {
      id: 9003,
      title: 'Related Two',
      slug: 'related-two',
      length: 9,
      user,
    },
  ],
};

export const fixtureColumn: StreamColumn = {
  slug: fixtureChannel.slug,
  channel: fixtureChannel,
  blockOrder: fixtureBlocks.map((b) => b.id),
};

export const fixtureSearchChannels: ArenaChannelSummary[] = [
  {
    id: 1,
    title: 'Type Design',
    slug: 'type-design-demo',
    length: 120,
    user,
    contents: fixtureBlocks.slice(0, 4),
  },
  {
    id: 2,
    title: 'False Science',
    slug: 'false-science',
    length: 48,
    user: { ...user, username: 'Sylve' },
    contents: fixtureBlocks.slice(0, 3),
  },
  {
    id: 3,
    title: 'Empty thumbs example',
    slug: 'empty-thumbs',
    length: 3,
    user,
    contents: null,
  },
];

export const fixtureSearchResult: ArenaSearchResponse = {
  term: 'design',
  total_pages: 12,
  current_page: 1,
  per: 24,
  length: fixtureSearchChannels.length,
  channels: fixtureSearchChannels,
};

export const fixtureSaved = [
  {
    id: '1',
    name: 'Research mix',
    hash: 'false-science&demo-channel',
    savedAt: Date.now(),
  },
];
