import type { ReactNode } from 'react';
import { useEffect } from 'react';
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { StreamProvider } from '../state/StreamContext';
import { Header } from '../components/Header';
import { EmptyHero } from '../components/EmptyHero';
import { AddPanel } from '../components/AddPanel';
import { SearchPanel } from '../components/SearchPanel';
import { BlockDetail } from '../components/BlockDetail';
import { BlockView } from '../components/BlockView';
import { StreamColumnView } from '../components/StreamColumn';
import { Loader, Toast } from '../components/Loader';
import {
  fixtureBlocks,
  fixtureColumn,
  fixtureSaved,
  fixtureSearchResult,
} from './fixtures';
import './gallery.css';
import '../styles/tokens.css';
import '../styles/primitives.css';

function Frame({
  id,
  title,
  note,
  tall,
  overlay,
  board,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  tall?: boolean;
  overlay?: boolean;
  board?: boolean;
  children: ReactNode;
}) {
  const cls = [
    'lab-frame',
    tall ? 'lab-frame--tall' : '',
    overlay ? 'lab-frame--overlay' : '',
    board ? 'lab-frame--board' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className="lab__section" id={id}>
      <h2>{title}</h2>
      {note ? <p>{note}</p> : null}
      <div className={cls}>{children}</div>
    </section>
  );
}

function LabShell({
  lab,
  children,
}: {
  lab: NonNullable<Parameters<typeof StreamProvider>[0]['lab']>;
  children: ReactNode;
}) {
  return <StreamProvider lab={lab}>{children}</StreamProvider>;
}

export function Gallery() {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  useEffect(() => {
    document.documentElement.dataset.gallery = '1';
    document.body.classList.remove('no-scroll');
    return () => {
      delete document.documentElement.dataset.gallery;
      document.body.classList.remove('no-scroll');
    };
  }, []);

  return (
    <div className="lab">
      <div className="lab__top">
        <div className="lab__title">Arena gallery</div>
        <nav className="lab__nav">
          <a href="#tokens">Tokens</a>
          <a href="#type">Type</a>
          <a href="#controls">Controls</a>
          <a href="#blocks">Blocks</a>
          <a href="#s0">S0 Empty</a>
          <a href="#s1">S1 Board</a>
          <a href="#s2">S2 Add</a>
          <a href="#s3">S3 Search</a>
          <a href="#s4">S4 Detail</a>
          <a href="#s5">S5 Loading</a>
          <a href="#s6">S6 Toast</a>
        </nav>
        <a className="lab__back quiet" href="/">
          ← Back to app
        </a>
      </div>

      <div className="lab__body">
        <p className="lab__intro">
          Edit the sibling <code>.css</code> next to each component, or{' '}
          <code>src/styles/tokens.css</code> /{' '}
          <code>src/styles/primitives.css</code> for global values. See{' '}
          <code>SCREEN_MAP.md</code> for the full map. Open anytime via{' '}
          <code>/?gallery=1</code>.
        </p>

        <section className="lab__section" id="tokens">
          <h2>Tokens</h2>
          <p>Colour tokens — edit in tokens.css</p>
          <div className="lab-frame lab-token-grid">
            <div>
              <div className="lab-swatch lab-swatch--dark">
                <i /> --color-dark
              </div>
              <div className="lab-swatch lab-swatch--light">
                <i /> --color-light
              </div>
              <div className="lab-swatch lab-swatch--lightest">
                <i /> --color-lightest
              </div>
              <div className="lab-swatch lab-swatch--hover">
                <i /> --color-hover
              </div>
              <div className="lab-swatch lab-swatch--muted">
                <i /> --color-muted
              </div>
              <div className="lab-swatch lab-swatch--wash">
                <i /> --color-wash
              </div>
            </div>
            <div className="lab-token-grid__type">
              <div className="mute">
                Control colors alias these (--color-control-hover,
                --color-field-border-hover, etc.) so hover/focus can be retargeted
                without hunting selectors.
              </div>
            </div>
          </div>
        </section>

        <section className="lab__section" id="type">
          <h2>Type</h2>
          <p>
            Three voices: label 10px · body 12px · headline 16px. Use
            .text-strong for weight at the same size.
          </p>
          <div className="lab-frame lab-type-stack">
            <div className="text-label">
              .text-label · 10px uppercase — labels / eyebrows
            </div>
            <div className="text-body">
              .text-body · 12px lowercase — default UI
            </div>
            <div className="text-body text-strong">
              .text-body.text-strong · 12px weight 600 — pull-forward
            </div>
            <div className="text-headline">
              .text-headline · 16px — headlines
            </div>
            <div className="text-headline text-strong">
              .text-headline.text-strong · 16px weight 600
            </div>
          </div>
        </section>

        <section className="lab__section" id="controls">
          <h2>Controls</h2>
          <p>
            Hover / focus / pressed / disabled — all from primitives.css
          </p>

          <div className="lab-control-grid">
            <div className="lab-control-card surface">
              <div className="eyebrow">Quiet</div>
              <button type="button" className="quiet">
                Default
              </button>
              <button type="button" className="quiet" aria-pressed="true">
                Pressed
              </button>
              <button type="button" className="quiet" disabled>
                Disabled
              </button>
              <a className="quiet" href="#controls">
                As link
              </a>
            </div>

            <div className="lab-control-card surface">
              <div className="eyebrow">Add</div>
              <button type="button" className="header__add">
                Add Channel
              </button>
              <button type="button" className="header__add" disabled>
                Disabled
              </button>
            </div>

            <div className="lab-control-card surface">
              <div className="eyebrow">Field</div>
              <input className="field" placeholder="Placeholder" defaultValue="" />
              <input className="field" defaultValue="With value" />
              <input className="field" placeholder="Disabled" disabled />
            </div>

            <div className="lab-control-card surface">
              <div className="eyebrow">Link</div>
              <a href="#controls">Plain link</a>
              <a className="link" href="#controls">
                .link
              </a>
            </div>

            <div className="lab-control-card invert lab-control-card--invert">
              <div className="eyebrow">Invert / dismiss</div>
              <span>Toast copy</span>
              <button type="button" className="invert-action">
                Dismiss
              </button>
            </div>
          </div>
        </section>

        <section className="lab__section" id="blocks">
          <h2>Block types</h2>
          <p>Image / Text / Link / Media / Attachment — click opens detail in app</p>
          <LabShell
            lab={{
              hydrated: true,
              columns: [],
              selectedBlock: null,
            }}
          >
            <div className="lab-block-rail">
              {fixtureBlocks.map((b) => (
                <div className="lab-block-item" key={b.id}>
                  <div className="lab-block-item__label">{b.class}</div>
                  <BlockView block={b} />
                </div>
              ))}
            </div>
          </LabShell>
        </section>

        <Frame
          id="s0"
          title="S0 — Empty"
          note="EmptyHero + saved mixes as blocks + header chrome"
          board
        >
          <LabShell lab={{ hydrated: true, columns: [], savedMixes: fixtureSaved }}>
            <Header />
            <EmptyHero />
          </LabShell>
        </Frame>

        <Frame
          id="s1"
          title="S1 — Board (one column fixture)"
          note="Header + StreamColumnView; columns fill width in the real app"
          board
        >
          <LabShell
            lab={{
              hydrated: true,
              columns: [fixtureColumn],
              density: 'focus',
            }}
          >
            <Header />
            <DndContext sensors={sensors} collisionDetection={closestCenter}>
              <SortableContext
                items={[fixtureColumn.slug]}
                strategy={horizontalListSortingStrategy}
              >
                <div className="stream-board">
                  <StreamColumnView column={fixtureColumn} />
                </div>
              </SortableContext>
            </DndContext>
          </LabShell>
        </Frame>

        <Frame
          id="s2"
          title="S2 — Add overlay"
          note="Slug + search fields + saved mixes list"
          overlay
        >
          <LabShell
            lab={{
              hydrated: true,
              columns: [fixtureColumn],
              addPanelOpen: true,
              savedMixes: fixtureSaved,
            }}
          >
            <AddPanel />
          </LabShell>
        </Frame>

        <Frame id="s3" title="S3 — Search overlay" note="Paginated results" overlay>
          <LabShell
            lab={{
              hydrated: true,
              columns: [],
              search: {
                open: true,
                term: 'design',
                page: 1,
                result: fixtureSearchResult,
              },
            }}
          >
            <SearchPanel />
          </LabShell>
        </Frame>

        <Frame
          id="s4"
          title="S4 — Block detail"
          note="Connections load live from API when you click a real block; fixture shows shell"
          overlay
        >
          <LabShell
            lab={{
              hydrated: true,
              columns: [fixtureColumn],
              selectedBlock: fixtureBlocks[2],
            }}
          >
            <BlockDetail />
          </LabShell>
        </Frame>

        <Frame id="s5" title="S5 — Loading" note="Loader over content" tall>
          <LabShell
            lab={{
              hydrated: true,
              columns: [fixtureColumn],
              loading: true,
              loadingLabel: 'Loading mix…',
            }}
          >
            <div style={{ padding: 40, opacity: 0.4 }}>Board underneath…</div>
            <Loader />
          </LabShell>
        </Frame>

        <Frame id="s6" title="S6 — Toast / error" note="Status line" tall>
          <LabShell
            lab={{
              hydrated: true,
              columns: [],
              toast: 'Mix link copied',
              error: 'Could not load: missing-slug',
            }}
          >
            <div
              style={{
                minHeight: '100%',
                height: '100%',
                position: 'relative',
                padding: 40,
                opacity: 0.45,
              }}
            >
              Board underneath…
              <Toast />
              <div className="error-banner" role="alert">
                <span>Could not load: missing-slug</span>
                <button type="button">Dismiss</button>
              </div>
            </div>
          </LabShell>
        </Frame>
      </div>
    </div>
  );
}
