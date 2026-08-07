/**
 * Smoke the v3 spike against the public API (no UI wiring).
 * Run: npm run spike:v3
 */
import {
  getLastV3RateLimit,
  v3FetchChannelPage,
  v3Ping,
  V3HttpError,
} from '../src/api/v3/index.ts';

async function main() {
  const ping = await v3Ping();
  console.log('ping', ping, 'rate', getLastV3RateLimit());

  const page = await v3FetchChannelPage('false-science', {
    page: 1,
    per: 5,
    withConnections: true,
    connectionsPer: 3,
  });

  console.log('channel', {
    slug: page.channel.slug,
    title: page.channel.title,
    length: page.channel.length,
    owner: page.channel.user.username,
    blocks: page.channel.contents.length,
    classes: page.channel.contents.map((b) => b.class),
    related: page.channel.channels?.length ?? 0,
    hasMoreContents: page.hasMoreContents,
    contentsPage: page.contentsPage,
    contentsTotalPages: page.contentsTotalPages,
  });

  const sample = page.channel.contents[0];
  if (sample) {
    console.log('first block', {
      id: sample.id,
      class: sample.class,
      title: sample.title,
      hasImage: Boolean(sample.image?.display?.url || sample.image?.thumb?.url),
      hasText: Boolean(sample.content_html || sample.content),
    });
  }

  console.log('rate after channel', getLastV3RateLimit());

  try {
    await fetch('https://api.are.na/v3/search?q=design&per=1').then(async (r) => {
      console.log('search status (expect 401 guest)', r.status, await r.text());
    });
  } catch (err) {
    console.log('search probe failed', err);
  }

  console.log('spike ok');
}

main().catch((err) => {
  if (err instanceof V3HttpError) {
    console.error('v3 error', err.status, err.url, err.rateLimit, err.body);
  } else {
    console.error(err);
  }
  process.exit(1);
});
