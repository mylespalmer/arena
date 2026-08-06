import { useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { StreamColumn } from '../types/arena';
import { BlockView } from './BlockView';
import { useStreams } from '../state/StreamContext';

interface Props {
  column: StreamColumn;
}

export function StreamColumnView({ column }: Props) {
  const { removeColumn, shuffleColumn, addChannelBySlug } = useStreams();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.slug });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const blocksById = useMemo(() => {
    const map = new Map(
      (column.channel.contents ?? []).map((b) => [b.id, b]),
    );
    return map;
  }, [column.channel.contents]);

  const orderedBlocks = column.blockOrder
    .map((id) => blocksById.get(id))
    .filter(Boolean);

  const related = column.channel.channels ?? [];

  return (
    <section
      ref={setNodeRef}
      style={style}
      className={`column${isDragging ? ' column--dragging' : ''}`}
      data-channel-slug={column.slug}
    >
      <div className="column__controls">
        <button
          type="button"
          className="column__drag"
          aria-label="Drag to reorder column"
          {...attributes}
          {...listeners}
        >
          Drag
        </button>
        {' / '}
        <button type="button" onClick={() => shuffleColumn(column.slug)}>
          Shuffle
        </button>
        {' / '}
        <button type="button" onClick={() => removeColumn(column.slug)}>
          Remove
        </button>
      </div>

      <header className="column__header">
        <div className="column__title">
          <span>{column.channel.title}</span>
          {column.channel.user ? (
            <>
              {' '}
              by{' '}
              <a
                href={`https://www.are.na/${column.channel.user.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                {column.channel.user.username}
              </a>
            </>
          ) : null}
        </div>
        <div className="column__info">
          <div>
            <a
              href={`https://www.are.na/${column.channel.user?.slug}/${column.channel.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              View on Are.na
            </a>
          </div>
          {typeof column.channel.follower_count === 'number' ? (
            <div>{column.channel.follower_count} followers</div>
          ) : null}
          {related.length > 0 ? (
            <div className="column__related">
              <div>Related:</div>
              <div className="column__related-list">
                {related.slice(0, 12).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    className="btn"
                    style={{ marginTop: 4 }}
                    onClick={() => void addChannelBySlug(rel.slug)}
                    title="Add related channel to mix"
                  >
                    {rel.title || rel.slug}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </header>

      {orderedBlocks.map((block) =>
        block ? <BlockView key={block.id} block={block} /> : null,
      )}
    </section>
  );
}
