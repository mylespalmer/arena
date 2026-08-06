import type { ReactNode } from 'react';
import type { ArenaBlock } from '../types/arena';
import { useStreams } from '../state/StreamContext';

function Caption({ block }: { block: ArenaBlock }) {
  const title = block.title?.trim();
  const source = block.source?.url;
  if (!title && !source) return null;
  return (
    <div className="block__caption">
      {title ? <div>{title}</div> : null}
      {source ? (
        <a
          className="block__link-url"
          href={source}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          {source}
        </a>
      ) : null}
    </div>
  );
}

export function BlockView({ block }: { block: ArenaBlock }) {
  const { openBlock } = useStreams();
  const klass = block.class;
  const imageSrc =
    block.image?.display?.url ||
    block.image?.large?.url ||
    block.image?.original?.url ||
    block.image?.thumb?.url;

  const open = () => openBlock(block);

  const shell = (inner: ReactNode) => (
    <div
      className="block"
      id={String(block.id)}
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      }}
    >
      <div className="block__inner">{inner}</div>
    </div>
  );

  if (klass === 'Image') {
    return shell(
      <>
        {imageSrc ? (
          <img src={imageSrc} alt={block.title || ''} loading="lazy" />
        ) : (
          <div>Image</div>
        )}
        <Caption block={block} />
      </>,
    );
  }

  if (klass === 'Text') {
    return shell(
      <>
        <div
          className="block__text"
          dangerouslySetInnerHTML={{
            __html: block.content_html || block.content || '',
          }}
        />
        <Caption block={block} />
      </>,
    );
  }

  if (klass === 'Media' || klass === 'Link') {
    const href = block.source?.url || block.embed?.url || undefined;
    const thumb = block.image?.display?.url || block.image?.thumb?.url;
    return shell(
      <>
        <div
          className={`block__link-card${thumb ? '' : ' block__link-card--no-thumb'}`}
        >
          {thumb ? <img src={thumb} alt="" loading="lazy" /> : null}
          <div className="block__link-body">
            <strong>{block.title || klass}</strong>
            {href ? (
              <a
                className="block__link-url"
                href={href}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                {href}
              </a>
            ) : null}
          </div>
        </div>
        <Caption block={block} />
      </>,
    );
  }

  if (klass === 'Attachment') {
    const file = block.attachment?.url || block.source?.url;
    const name = block.attachment?.file_name || block.title || 'Attachment';
    return shell(
      <>
        <div className="block__attachment">
          <div>{name}</div>
          {file ? (
            <a
              href={file}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              Open file
            </a>
          ) : null}
        </div>
        <Caption block={block} />
      </>,
    );
  }

  if (imageSrc) {
    return shell(
      <>
        <img src={imageSrc} alt={block.title || ''} loading="lazy" />
        <Caption block={block} />
      </>,
    );
  }

  return shell(
    <div className="block__attachment">{block.title || klass || 'Block'}</div>,
  );
}
