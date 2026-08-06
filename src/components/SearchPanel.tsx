import { useEffect, useMemo, useState } from 'react';
import { fetchChannelPreview } from '../api/arena';
import type { ArenaBlock, ArenaChannelSummary } from '../types/arena';
import { useStreams } from '../state/StreamContext';

type Enriched = ArenaChannelSummary & { previewContents?: ArenaBlock[] };

export function SearchPanel() {
  const { state, closeSearch, runSearch, addChannelFromSearch } = useStreams();
  const { search } = state;
  const [enriched, setEnriched] = useState<Record<number, Enriched>>({});

  useEffect(() => {
    if (search.open) document.body.classList.add('no-scroll');
    else document.body.classList.remove('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [search.open]);

  const channels = useMemo(() => search.result?.channels ?? [], [search.result]);

  useEffect(() => {
    if (!search.open || !channels.length) return;
    let cancelled = false;
    const missing = channels.filter(
      (c) => !c.contents?.length && !enriched[c.id]?.previewContents,
    );

    (async () => {
      const concurrency = 6;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- enrich when result page changes
  }, [search.open, search.result?.current_page, search.result?.term]);

  if (!search.open || !search.result) return null;

  const { result, page } = search;
  const totalPages = result.total_pages || 1;

  return (
    <div className="search-panel" role="dialog" aria-modal="true" aria-label="Search">
      <div className="search-panel__bar">
        <div>
          <div className="search-panel__title">{result.term}</div>
          <div className="search-panel__meta">
            Page {page} of {totalPages.toLocaleString()}
          </div>
        </div>
        <div className="search-panel__pager">
          <button type="button" className="btn" onClick={closeSearch}>
            Stop Searching <span className="kbd-hint">Esc</span>
          </button>
          <button
            type="button"
            className="btn"
            disabled={page <= 1}
            onClick={() => void runSearch(result.term, page - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn"
            disabled={page >= totalPages}
            onClick={() => void runSearch(result.term, page + 1)}
          >
            Next
          </button>
        </div>
      </div>

      <div className="search-results">
        {channels.map((channel, i) => {
          const data = enriched[channel.id] ?? channel;
          const thumbs = (data.previewContents ?? data.contents ?? []).slice(0, 8);
          return (
            <div
              className="search-item"
              key={channel.id}
              style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}
            >
              <button
                type="button"
                className="btn btn--solid"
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
              <div className="search-item__meta">
                <div className="search-item__title">
                  <a
                    href={`https://www.are.na/${channel.user?.slug}/${channel.slug}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {channel.title}
                  </a>
                </div>
                <div className="search-item__sub">
                  {channel.length.toLocaleString()} blocks
                  {channel.user?.username ? ` · ${channel.user.username}` : ''}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
