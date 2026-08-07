import { useEffect, useState } from 'react';
import {
  fetchBlock,
  fetchBlockChannels,
  fetchChannelPreview,
} from '../api/arena';
import type {
  ArenaBlock,
  ArenaChannelSummary,
} from '../types/arena';
import { useStreams } from '../state/StreamContext';
import { Ring } from './Ring';
import './Overlay.css';
import './BlockDetail.css';

function thumbUrl(block: ArenaBlock) {
  return (
    block.image?.thumb?.url ||
    block.image?.display?.url ||
    block.image?.large?.url ||
    null
  );
}

export function BlockDetail() {
  const { state, isLab, closeBlock, addChannelBySlug } = useStreams();
  const seed = state.selectedBlock;
  const [block, setBlock] = useState<ArenaBlock | null>(seed);
  const [channels, setChannels] = useState<ArenaChannelSummary[]>([]);
  const [previews, setPreviews] = useState<ArenaBlock[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const isChannel = seed?.class === 'Channel';

  useEffect(() => {
    if (!seed) {
      setBlock(null);
      setChannels([]);
      setPreviews([]);
      return;
    }

    let cancelled = false;
    setBlock(seed);
    setLoading(true);
    setError(null);
    setPreviews(seed.contents?.slice(0, 12) ?? []);
    if (!isLab) document.body.classList.add('no-scroll');

    (async () => {
      try {
        if (seed.class === 'Channel') {
          const slug = seed.slug || String(seed.id);
          const channel = await fetchChannelPreview(slug);
          if (cancelled) return;
          setBlock({
            ...seed,
            ...channel,
            class: 'Channel',
            title: channel.title ?? seed.title,
            slug: channel.slug ?? seed.slug,
            length: channel.length ?? seed.length,
            user: channel.user ?? seed.user,
            contents: channel.contents ?? seed.contents,
          });
          setPreviews((channel.contents ?? seed.contents ?? []).slice(0, 12));
          setChannels([]);
          return;
        }

        const [full, connections] = await Promise.all([
          fetchBlock(seed.id).catch(() => seed),
          fetchBlockChannels(seed.id),
        ]);
        if (cancelled) return;
        setBlock(full);
        setChannels(connections.channels);
      } catch {
        if (!cancelled) setError('Could not load details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      if (!isLab) document.body.classList.remove('no-scroll');
    };
  }, [seed, isLab]);

  if (!seed || !block) return null;

  const imageSrc =
    block.image?.display?.url ||
    block.image?.large?.url ||
    block.image?.original?.url;
  const href =
    block.source?.url || block.embed?.url || block.attachment?.url || undefined;
  const embedHtml = block.embed?.html;
  const attachmentName =
    block.attachment?.file_name ||
    (block.class === 'Attachment' ? block.title : null);
  const contentType = block.attachment?.content_type || '';
  const fileKind = contentType.includes('pdf')
    ? 'PDF'
    : contentType
      ? contentType.split('/').pop()?.toUpperCase()
      : null;

  const channelSlug = block.slug || undefined;
  const channelUser = block.user;
  const channelLength = block.length;

  const addChannel = async () => {
    if (!channelSlug || adding) return;
    setAdding(true);
    try {
      closeBlock();
      await addChannelBySlug(channelSlug);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="overlay overlay--detail"
      role="dialog"
      aria-modal="true"
      aria-label={isChannel ? 'Channel detail' : 'Block detail'}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeBlock();
      }}
    >
      <button type="button" className="quiet overlay__close" onClick={closeBlock}>
        Close
      </button>

      <div className="detail">
        <div className="detail__main">
          {isChannel ? (
            <>
              {previews.length > 0 ? (
                <div className="detail__thumbs">
                  {previews.map((b) => {
                    const src = thumbUrl(b);
                    return src ? (
                      <img
                        key={b.id}
                        className="detail__thumb"
                        src={src}
                        alt=""
                        loading="lazy"
                      />
                    ) : (
                      <div
                        key={b.id}
                        className="detail__thumb detail__thumb--empty"
                      >
                        {b.class?.[0] || '?'}
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <div className="detail__class">Channel</div>
              {block.title ? (
                <div className="detail__title">{block.title}</div>
              ) : null}
              <div className="detail__status">
                {channelLength != null ? `${channelLength} blocks` : null}
                {channelUser?.username
                  ? `${channelLength != null ? ' · ' : ''}by ${channelUser.username}`
                  : null}
              </div>

              {channelSlug ? (
                <div className="detail__actions">
                  <button
                    type="button"
                    className="header__add"
                    onClick={() => void addChannel()}
                    disabled={adding}
                  >
                    {adding ? 'Adding…' : 'Add to mix'}
                  </button>
                  <a
                    className="detail__source"
                    href={`https://www.are.na/${channelUser?.slug ?? 'channel'}/${channelSlug}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on Are.na
                  </a>
                </div>
              ) : null}

              {loading ? (
                <div className="detail__status detail__status--loading">
                  <Ring />
                  <span>Loading channel…</span>
                </div>
              ) : null}
              {error ? <div className="detail__status">{error}</div> : null}
            </>
          ) : (
            <>
              {imageSrc ? (
                <img
                  className="detail__image"
                  src={imageSrc}
                  alt={block.title || ''}
                />
              ) : block.class === 'Attachment' ? (
                <div className="block__file detail__file" aria-hidden="true">
                  <span className="block__file-mark">{fileKind || 'FILE'}</span>
                </div>
              ) : null}

              <div className="detail__class">{block.class}</div>
              {block.title ? (
                <div className="detail__title">{block.title}</div>
              ) : null}
              {attachmentName && attachmentName !== block.title ? (
                <div className="detail__status">{attachmentName}</div>
              ) : null}

              {block.class === 'Text' &&
              (block.content_html || block.content) ? (
                <div
                  className="detail__text"
                  dangerouslySetInnerHTML={{
                    __html: block.content_html || block.content || '',
                  }}
                />
              ) : null}

              {embedHtml ? (
                <div
                  className="detail__embed"
                  dangerouslySetInnerHTML={{ __html: embedHtml }}
                />
              ) : null}

              {href ? (
                <a
                  className="detail__source"
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {href}
                </a>
              ) : null}

              {loading ? (
                <div className="detail__status detail__status--loading">
                  <Ring />
                  <span>Loading connections…</span>
                </div>
              ) : null}
              {error ? <div className="detail__status">{error}</div> : null}
            </>
          )}
        </div>

        {!isChannel ? (
          <div className="detail__side">
            <div className="detail__side-label">Also connected to</div>
            {channels.length === 0 && !loading ? (
              <div className="detail__status">No other public channels found.</div>
            ) : (
              <ul className="detail__channels">
                {channels.map((ch) => (
                  <li key={ch.id}>
                    <button
                      type="button"
                      className="quiet"
                      onClick={() => {
                        closeBlock();
                        void addChannelBySlug(ch.slug);
                      }}
                    >
                      {ch.title || ch.slug}
                    </button>
                    <span className="detail__meta">
                      {ch.length != null ? ` ${ch.length}` : ''}
                      {ch.user?.username ? ` · ${ch.user.username}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
