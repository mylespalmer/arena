import { useEffect } from 'react';
import { useStreams } from '../state/StreamContext';

export function SearchPanel() {
  const { state, closeSearch, runSearch, addChannelFromSearch } = useStreams();
  const { search } = state;

  useEffect(() => {
    if (search.open) document.body.classList.add('no-scroll');
    else document.body.classList.remove('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [search.open]);

  if (!search.open || !search.result) return null;

  const { result, page } = search;
  const channels = result.channels ?? [];
  const totalPages = result.total_pages || 1;

  return (
    <div className="search-panel" role="dialog" aria-modal="true">
      <div className="search-panel__bar">
        <button type="button" className="btn" onClick={closeSearch}>
          Stop Searching
        </button>
        <span>{result.term}</span>
        <span className="search-panel__meta">
          {page} of {totalPages}
        </span>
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

      <div className="search-results">
        {channels.map((channel) => (
          <div className="search-item" key={channel.id}>
            <button
              type="button"
              className="btn"
              onClick={() =>
                void addChannelFromSearch(channel.slug || String(channel.id))
              }
            >
              Add to Mix
            </button>
            <div className="search-item__thumbs">
              {(channel.contents ?? []).slice(0, 8).map((block) =>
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
                  />
                ) : (
                  <div
                    key={block.id}
                    className="search-item__thumb search-item__thumb--empty"
                  >
                    {block.class?.[0] || '?'}
                  </div>
                ),
              )}
            </div>
            <div className="search-item__title">
              <a
                href={`https://www.are.na/${channel.user?.slug}/${channel.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                {channel.title} ({channel.length})
              </a>
              {channel.user?.username ? (
                <span> by {channel.user.username}</span>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
