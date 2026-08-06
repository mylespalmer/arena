import { useEffect, useState } from 'react';
import { fetchBlock, fetchBlockChannels } from '../api/arena';
import type { ArenaBlock, ArenaChannelSummary } from '../types/arena';
import { useStreams } from '../state/StreamContext';

export function BlockDetail() {
  const { state, closeBlock, addChannelBySlug } = useStreams();
  const seed = state.selectedBlock;
  const [block, setBlock] = useState<ArenaBlock | null>(seed);
  const [channels, setChannels] = useState<ArenaChannelSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!seed) {
      setBlock(null);
      setChannels([]);
      return;
    }

    let cancelled = false;
    setBlock(seed);
    setLoading(true);
    setError(null);
    document.body.classList.add('no-scroll');

    (async () => {
      try {
        const [full, connections] = await Promise.all([
          fetchBlock(seed.id).catch(() => seed),
          fetchBlockChannels(seed.id),
        ]);
        if (cancelled) return;
        setBlock(full);
        setChannels(connections.channels);
      } catch {
        if (!cancelled) setError('Could not load block details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      document.body.classList.remove('no-scroll');
    };
  }, [seed]);

  if (!seed || !block) return null;

  const imageSrc =
    block.image?.display?.url ||
    block.image?.large?.url ||
    block.image?.original?.url;
  const href = block.source?.url || block.embed?.url || undefined;
  const embedHtml = block.embed?.html;

  return (
    <div
      className="overlay overlay--detail"
      role="dialog"
      aria-modal="true"
      aria-label="Block detail"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeBlock();
      }}
    >
      <button type="button" className="quiet overlay__close" onClick={closeBlock}>
        Close
      </button>

      <div className="detail">
        <div className="detail__main">
          <div className="detail__class">{block.class}</div>
          {block.title ? <div className="detail__title">{block.title}</div> : null}

          {imageSrc ? (
            <img className="detail__image" src={imageSrc} alt={block.title || ''} />
          ) : null}

          {block.class === 'Text' && (block.content_html || block.content) ? (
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
            <a className="detail__source" href={href} target="_blank" rel="noreferrer">
              {href}
            </a>
          ) : null}

          {loading ? <div className="detail__status">Loading connections…</div> : null}
          {error ? <div className="detail__status">{error}</div> : null}
        </div>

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
      </div>
    </div>
  );
}
