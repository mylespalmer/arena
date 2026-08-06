import { useState } from 'react';
import type { ArenaBlock } from '../types/arena';

function Caption({ block }: { block: ArenaBlock }) {
  const title = block.title?.trim();
  const source = block.source?.url;
  if (!title && !source) return null;
  return (
    <div className="block__caption">
      {title ? <div>{title}</div> : null}
      {source ? (
        <a className="block__link-url" href={source} target="_blank" rel="noreferrer">
          {source}
        </a>
      ) : null}
    </div>
  );
}

function TypeBadge({ label }: { label: string }) {
  return <div className="block__type">{label}</div>;
}

export function BlockView({ block }: { block: ArenaBlock }) {
  const [expanded, setExpanded] = useState(false);
  const klass = block.class;
  const embedHtml = block.embed?.html || null;
  const imageSrc =
    block.image?.display?.url ||
    block.image?.large?.url ||
    block.image?.original?.url ||
    block.image?.thumb?.url;

  if (klass === 'Image') {
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <TypeBadge label="Image" />
          {imageSrc ? (
            <img src={imageSrc} alt={block.title || ''} loading="lazy" />
          ) : (
            <div>Image</div>
          )}
          <Caption block={block} />
        </div>
      </div>
    );
  }

  if (klass === 'Text') {
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <TypeBadge label="Text" />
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
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <TypeBadge label="Media" />
          {expanded && embedHtml ? (
            <div
              className="block__embed"
              dangerouslySetInnerHTML={{ __html: embedHtml }}
            />
          ) : (
            <>
              {imageSrc ? (
                <img src={imageSrc} alt={block.title || ''} loading="lazy" />
              ) : null}
              <div className="block__link-body" style={{ width: '100%', textAlign: 'left' }}>
                <strong>{block.title || 'Media'}</strong>
                {block.source?.url ? (
                  <a
                    className="block__link-url"
                    href={block.source.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {block.source.url}
                  </a>
                ) : null}
              </div>
              {embedHtml ? (
                <button
                  type="button"
                  className="btn block__expand"
                  onClick={() => setExpanded(true)}
                >
                  Expand embed
                </button>
              ) : null}
            </>
          )}
          <Caption block={block} />
        </div>
      </div>
    );
  }

  if (klass === 'Link') {
    const href = block.source?.url || block.embed?.url || undefined;
    const thumb = block.image?.display?.url || block.image?.thumb?.url;
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <TypeBadge label="Link" />
          {expanded && embedHtml ? (
            <div
              className="block__embed"
              dangerouslySetInnerHTML={{ __html: embedHtml }}
            />
          ) : (
            <div
              className={`block__link-card${thumb ? '' : ' block__link-card--no-thumb'}`}
            >
              {thumb ? <img src={thumb} alt="" loading="lazy" /> : null}
              <div className="block__link-body">
                <strong>{block.title || 'Untitled link'}</strong>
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
                {embedHtml ? (
                  <button
                    type="button"
                    className="btn block__expand"
                    onClick={() => setExpanded(true)}
                  >
                    Expand preview
                  </button>
                ) : null}
              </div>
            </div>
          )}
          <Caption block={block} />
        </div>
      </div>
    );
  }

  if (klass === 'Attachment') {
    const file = block.attachment?.url || block.source?.url;
    const name = block.attachment?.file_name || block.title || 'Attachment';
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <TypeBadge label="Attachment" />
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

  if (imageSrc) {
    return (
      <div className="block" id={String(block.id)}>
        <div className="block__inner">
          <TypeBadge label={String(klass || 'Block')} />
          <img src={imageSrc} alt={block.title || ''} loading="lazy" />
          <Caption block={block} />
        </div>
      </div>
    );
  }

  return (
    <div className="block" id={String(block.id)}>
      <div className="block__inner">
        <TypeBadge label={String(klass || 'Block')} />
        <div className="block__attachment">{block.title || klass || 'Block'}</div>
      </div>
    </div>
  );
}
