import { useEffect, useMemo, useState } from 'react';
import { fetchChannelPreview } from '../api/arena';
import type { ArenaBlock, ArenaChannelSummary } from '../types/arena';
import { useStreams } from '../state/StreamContext';
import './SearchPanel.css';

type Enriched = ArenaChannelSummary & { previewContents?: ArenaBlock[] };

export function SearchPanel() {
  const { state, isLab, closeSearch, runSearch, addChannelFromSearch } = useStreams();
  const { search } = state;
  const [enriched, setEnriched] = useState<Record<number, Enriched>>({});

  useEffect(() => {
    if (isLab) return;
    if (search.open) document.body.classList.add('no-scroll');
    else document.body.classList.remove('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [search.open, isLab]);

  const channels = useMemo(
    () => (search.result?.channels ?? []).filter((c) => (c.length ?? 0) > 0),
    [search.result],
  );

  useEffect(() => {
    if (!search.open || !channels.length) return;
    let cancelled = false;
    const missing = channels.filter(
      (c) => !c.contents?.length && !enriched[c.id]?.previewContents,
    );

    (async () => {
      const concurrency = 2;
      for (let i = 0; i < missing.length; i += concurrency) {
        const batch = missing.slice(i, i + concurrency);
        const results = await Promise.allSettled(
          batch.map((c) => fetchChannelPreview(c.slug || String(c.id))),
        );
        if (cancelled) return;
        setEnriched((prev) => {
          const next = { ...prev };
          results.forEach((r, idx) => {
            const original = batch[idx];
            if (r.status === 'fulfilled') {
              next[original.id] = {
                ...original,
                ...r.value,
                previewContents: r.value.contents ?? [],
              };
            }
          });
          return next;
        });
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.open, search.result?.current_page, search.result?.term]);

  if (!search.open || !search.result) return null;

  const { result, page } = search;
  const totalPages = result.total_pages || 1;

  return (
    <div className="search-panel" role="dialog" aria-modal="true" aria-label="Search">
      <div className="search-panel__bar">
        <button type="button" className="quiet" onClick={closeSearch}>
          Stop Searching
        </button>
        <span>{result.term}</span>
        <span className="search-panel__meta">
          {page} of {totalPages.toLocaleString()}
        </span>
        <button
          type="button"
          className="quiet"
          disabled={page <= 1}
          onClick={() => void runSearch(result.term, page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="quiet"
          disabled={page >= totalPages}
          onClick={() => void runSearch(result.term, page + 1)}
        >
          Next
        </button>
      </div>

      <div className="search-results">
        {channels.map((channel) => {
          const data = enriched[channel.id] ?? channel;
          const thumbs = (data.previewContents ?? data.contents ?? []).slice(0, 8);
          return (
            <div className="search-item" key={channel.id}>
              <button
                type="button"
                className="quiet"
                onClick={() =>
                  void addChannelFromSearch(channel.slug || String(channel.id))
                }
              >
                Add to Mix
              </button>
              <div className="search-item__thumbs">
                {thumbs.length
                  ? thumbs.map((block) =>
                      block.image?.thumb?.url || block.image?.display?.url ? (
                        <img
                          key={block.id}
                          className="search-item__thumb"
                          src={
                            block.image.thumb?.url ||
                            block.image.display?.url ||
                            ''
                          }
                          alt=""
                          loading="lazy"
                        />
                      ) : (
                        <div
                          key={block.id}
                          className="search-item__thumb search-item__thumb--empty"
                        >
                          {block.class?.[0] || '?'}
                        </div>
                      ),
                    )
                  : Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="search-item__thumb search-item__thumb--empty"
                      >
                        …
                      </div>
                    ))}
              </div>
              <div className="search-item__title">
                <a
                  href={`https://www.are.na/${channel.user?.slug}/${channel.slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {channel.title} ({channel.length})
                </a>
                {channel.user?.username ? ` by ${channel.user.username}` : ''}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
