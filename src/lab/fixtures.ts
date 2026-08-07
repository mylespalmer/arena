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

/** Local static placeholder — no network */
const PLACEHOLDER = '/placeholder.svg';

export const fixtureBlocks: ArenaBlock[] = [
  {
    id: 101,
    title: 'Sample image',
    class: 'Image',
    image: {
      display: { url: PLACEHOLDER },
      thumb: { url: PLACEHOLDER },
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
      display: { url: PLACEHOLDER },
      thumb: { url: PLACEHOLDER },
    },
  },
  {
    id: 104,
    title: 'Media item',
    class: 'Media',
    source: { url: 'https://www.are.na' },
    image: { display: { url: PLACEHOLDER }, thumb: { url: PLACEHOLDER } },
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
    // No image — gallery demos the file placeholder fallback
  },
  {
    id: 106,
    title: 'Scanned page',
    class: 'Attachment',
    attachment: {
      file_name: 'scan.pdf',
      url: 'https://www.are.na',
      content_type: 'application/pdf',
    },
    image: {
      display: { url: PLACEHOLDER },
      thumb: { url: PLACEHOLDER },
    },
  },
  {
    id: 107,
    title: 'Related channel',
    class: 'Channel',
    slug: 'demo-related',
    length: 24,
    user,
    contents: [
      {
        id: 201,
        title: 'Preview A',
        class: 'Image',
        image: { thumb: { url: PLACEHOLDER }, display: { url: PLACEHOLDER } },
      },
      {
        id: 202,
        title: 'Preview B',
        class: 'Image',
        image: { thumb: { url: PLACEHOLDER }, display: { url: PLACEHOLDER } },
      },
      {
        id: 203,
        title: 'Preview C',
        class: 'Image',
        image: { thumb: { url: PLACEHOLDER }, display: { url: PLACEHOLDER } },
      },
    ],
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
    thumbs: [PLACEHOLDER, PLACEHOLDER, PLACEHOLDER, PLACEHOLDER, PLACEHOLDER, PLACEHOLDER],
  },
  {
    id: '2',
    name: 'Graphic design',
    hash: 'graphic-design-is-a-fine-job-to-have',
    savedAt: Date.now() - 86_400_000,
    thumbs: [PLACEHOLDER, PLACEHOLDER, PLACEHOLDER],
  },
];
