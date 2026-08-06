import { useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { StreamColumn } from '../types/arena';
import { BlockView } from './BlockView';
import { useStreams } from '../state/StreamContext';

interface Props {
  column: StreamColumn;
  index: number;
}

export function StreamColumnView({ column, index }: Props) {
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
    animationDelay: `${Math.min(index, 8) * 40}ms`,
  };

  const blocksById = useMemo(() => {
    return new Map((column.channel.contents ?? []).map((b) => [b.id, b]));
  }, [column.channel.contents]);

  const orderedBlocks = column.blockOrder
    .map((id) => blocksById.get(id))
    .filter(Boolean);

  const related = column.channel.channels ?? [];
  const count = orderedBlocks.length;

  return (
    <section
      ref={setNodeRef}
      style={style}
      className={`column${isDragging ? ' column--dragging' : ''}`}
      data-channel-slug={column.slug}
    >
      <div className="column__rail">
        <button
          type="button"
          className="column__drag"
          aria-label="Drag to reorder column"
          {...attributes}
          {...listeners}
        >
          Drag
        </button>
        <div className="column__rail-actions">
          <button type="button" onClick={() => shuffleColumn(column.slug)}>
            Shuffle
          </button>
          <button type="button" onClick={() => removeColumn(column.slug)}>
            Remove
          </button>
        </div>
      </div>

      <header className="column__header">
        <div className="column__title">
          <span className="column__title-kicker">
            {count} blocks · {column.slug}
          </span>
          {column.channel.title}
        </div>
        <div className="column__info">
          {column.channel.user ? (
            <div>
              by{' '}
              <a
                href={`https://www.are.na/${column.channel.user.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                {column.channel.user.username}
              </a>
            </div>
          ) : null}
          <div>
            <a
              href={`https://www.are.na/${column.channel.user?.slug}/${column.channel.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              View on Are.na
            </a>
            {typeof column.channel.follower_count === 'number'
              ? ` · ${column.channel.follower_count} followers`
              : null}
          </div>
          {related.length > 0 ? (
            <div className="column__related">
              <div className="column__related-label">Related channels</div>
              <div className="column__related-list">
                {related.slice(0, 16).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    className="related-chip"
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

      {orderedBlocks.length === 0 ? (
        <div className="column__empty">This channel has no blocks.</div>
      ) : (
        orderedBlocks.map((block) =>
          block ? <BlockView key={block.id} block={block} /> : null,
        )
      )}
    </section>
  );
}
