import type { ArenaBlock } from '../types/arena';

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
        >
          {source}
        </a>
      ) : null}
    </div>
  );
}

export function BlockView({ block }: { block: ArenaBlock }) {
  const klass = block.class;

  if (klass === 'Image' || block.image?.display?.url || block.image?.large?.url) {
    const src =
      block.image?.display?.url ||
      block.image?.large?.url ||
      block.image?.original?.url;
    if (src) {
      return (
        <div className="block" id={String(block.id)}>
          <div className="block__inner">
            <img src={src} alt={block.title || ''} />
            <Caption block={block} />
          </div>
        </div>
      );
    }
  }

  if (klass === 'Text') {
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <div
            className="block__text"
            dangerouslySetInnerHTML={{
              __html: block.content_html || block.content || '',
            }}
          />
          <Caption block={block} />
        </div>
      </div>
    );
  }

  if (klass === 'Media') {
    const html = block.embed?.html || block.content_html;
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          {html ? (
            <div
              className="block__embed"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <div>Media</div>
          )}
          <Caption block={block} />
        </div>
      </div>
    );
  }

  if (klass === 'Link') {
    const href = block.source?.url || block.embed?.url || undefined;
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          {block.image?.display?.url ? (
            <img src={block.image.display.url} alt={block.title || ''} />
          ) : null}
          <div className="block__attachment">
            <div>{block.title || 'Link'}</div>
            {href ? (
              <a
                className="block__link-url"
                href={href}
                target="_blank"
                rel="noreferrer"
              >
                {href}
              </a>
            ) : null}
          </div>
          <Caption block={block} />
        </div>
      </div>
    );
  }

  if (klass === 'Attachment') {
    const file = block.attachment?.url || block.source?.url;
    const name =
      block.attachment?.file_name || block.title || 'Attachment';
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <div className="block__attachment">
            <div>{name}</div>
            {file ? (
              <a href={file} target="_blank" rel="noreferrer">
                Open file
              </a>
            ) : null}
          </div>
          <Caption block={block} />
        </div>
      </div>
    );
  }

  // Fallback: try image, then title
  if (block.image?.display?.url) {
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <img src={block.image.display.url} alt={block.title || ''} />
          <Caption block={block} />
        </div>
      </div>
    );
  }

  return (
    <div className="block" id={String(block.id)}>
      <div className="block__inner">
        <div className="block__attachment">
          {block.title || klass || 'Block'}
        </div>
      </div>
    </div>
  );
}
