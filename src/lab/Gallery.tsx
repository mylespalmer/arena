import type { ReactNode } from 'react';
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
import '../styles/app.css';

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

  return (
    <div className="lab">
      <div className="lab__top">
        <div className="lab__title">Arena gallery</div>
        <nav className="lab__nav">
          <a href="#tokens">Tokens</a>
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
          Every screen state and shared control, rendered from the real
          components. Tweak <code>src/styles/tokens.css</code> and{' '}
          <code>src/styles/app.css</code> (or a component file) and changes land
          everywhere — including here. Open anytime via{' '}
          <code>/?gallery=1</code>.
        </p>

        <section className="lab__section" id="tokens">
          <h2>Tokens</h2>
          <p>Colour + type living in tokens.css</p>
          <div className="lab-frame" style={{ padding: 16 }}>
            <div className="lab-swatch">
              <i style={{ background: 'rgb(34,19,81)' }} /> --color-dark
            </div>
            <div className="lab-swatch">
              <i style={{ background: 'rgb(230,230,230)' }} /> --color-light
            </div>
            <div className="lab-swatch">
              <i style={{ background: '#fff', border: '1px solid #ccc' }} />{' '}
              --color-lightest
            </div>
            <div style={{ marginTop: 12 }}>
              Body type: Helvetica 10px · Help text uses 18px in overlays only
            </div>
          </div>
        </section>

        <section className="lab__section" id="controls">
          <h2>Controls</h2>
          <p>Quiet text actions and the field — not “button components”</p>
          <div className="lab-frame--row">
            <button type="button" className="quiet">
              Quiet action
            </button>
            <button type="button" className="quiet" aria-pressed="true">
              Pressed
            </button>
            <button type="button" className="header__add">
              Add Channel
            </button>
            <input className="field" placeholder="Enter Channel Slug" readOnly />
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
                <BlockView key={b.id} block={b} />
              ))}
            </div>
          </LabShell>
        </section>

        <Frame
          id="s0"
          title="S0 — Empty"
          note="EmptyHero + header chrome"
          board
        >
          <LabShell lab={{ hydrated: true, columns: [] }}>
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
              density: 'dense',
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

        <Frame id="s6" title="S6 — Toast / error" note="Status line">
          <LabShell
            lab={{
              hydrated: true,
              columns: [],
              toast: 'Mix link copied',
              error: 'Could not load: missing-slug',
            }}
          >
            <div style={{ minHeight: 120, position: 'relative' }}>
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
