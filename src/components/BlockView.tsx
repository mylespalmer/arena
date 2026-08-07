import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { ArenaBlock } from '../types/arena';
import { useStreams } from '../state/StreamContext';
import {
  loadChannelBlockThumbs,
  thumbsFromContents,
} from '../utils/channelPreview';
import './BlockView.css';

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

/** Hover-only meta for Link/Media — URL never shown by default */
function LinkCaption({
  title,
  href,
}: {
  title?: string | null;
  href?: string;
}) {
  const label = title?.trim();
  if (!label && !href) return null;
  return (
    <div className="block__caption">
      {label ? <div>{label}</div> : null}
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
  );
}

function ChannelBlockBody({ block }: { block: ArenaBlock }) {
  const seed = thumbsFromContents(block.contents);
  const [thumbs, setThumbs] = useState<string[]>(seed);
  const rootRef = useRef<HTMLDivElement>(null);
  const key = block.slug || String(block.id);

  useEffect(() => {
    if (seed.length || !key) return;
    const node = rootRef.current;
    if (!node) return;

    let cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        void loadChannelBlockThumbs(key).then((urls) => {
          if (!cancelled && urls.length) setThumbs(urls);
        });
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(node);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [key, seed.length]);

  const meta = [
    block.length != null ? `${block.length}` : null,
    block.user?.username ? `by ${block.user.username}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="block__channel-body" ref={rootRef}>
      {thumbs.length > 0 ? (
        <div className="block__channel-thumbs">
          {thumbs.map((src, i) => (
            <img key={`${i}-${src}`} src={src} alt="" loading="lazy" />
          ))}
        </div>
      ) : (
        <div className="block__file" aria-hidden="true">
          <span className="block__file-mark">CH</span>
        </div>
      )}
      <div className="block__link-body">
        <strong>{block.title || block.slug || 'Channel'}</strong>
        {meta ? <span className="block__channel-meta">{meta}</span> : null}
      </div>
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

  const shell = (inner: ReactNode, mod = '') => (
    <div
      className={`block${mod ? ` ${mod}` : ''}`}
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
    const title = block.title?.trim() || null;

    // Image fills block; title + URL only on hover (URL never default)
    if (imageSrc) {
      return shell(
        <>
          <img
            className="block__asset"
            src={imageSrc}
            alt={title || ''}
            loading="lazy"
          />
          <LinkCaption title={title} href={href} />
        </>,
        'block--media',
      );
    }

    // No preview: title only by default; URL on hover
    return shell(
      <>
        <div className="block__link-body">
          <strong>{title || klass}</strong>
        </div>
        <LinkCaption href={href} />
      </>,
      'block--media',
    );
  }

  if (klass === 'Channel') {
    return shell(<ChannelBlockBody block={block} />, 'block--channel');
  }

  if (klass === 'Attachment') {
    const file = block.attachment?.url || block.source?.url;
    const name = block.attachment?.file_name || block.title || 'Attachment';
    const contentType = block.attachment?.content_type || '';
    const kind = contentType.includes('pdf')
      ? 'PDF'
      : contentType.split('/').pop()?.toUpperCase() || 'FILE';

    return shell(
      <>
        {imageSrc ? (
          <img src={imageSrc} alt={name} loading="lazy" />
        ) : (
          <div className="block__file" aria-hidden="true">
            <span className="block__file-mark">{kind}</span>
          </div>
        )}
        {file ? (
          <a
            className="block__file-link"
            href={file}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            Open file
          </a>
        ) : null}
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
