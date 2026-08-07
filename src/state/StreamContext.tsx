import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { fetchChannel, searchChannels } from '../api/arena';
import type {
  ArenaBlock,
  ArenaSearchResponse,
  LayoutDensity,
  SavedMix,
  StreamColumn,
} from '../types/arena';
import { SAVED_MIXES_KEY } from '../types/arena';
import { collectThumbsFromColumns } from '../utils/mixThumbs';

function readSavedMixes(): SavedMix[] {
  try {
    const raw = localStorage.getItem(SAVED_MIXES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedMix[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedMixes(mixes: SavedMix[]) {
  localStorage.setItem(SAVED_MIXES_KEY, JSON.stringify(mixes));
}

function readHashSlugs(): string[] {
  const hash = window.location.hash.replace(/^#/, '').trim();
  if (!hash) return [];
  return hash.split('&').map((s) => decodeURIComponent(s)).filter(Boolean);
}

function writeHashSlugs(slugs: string[]) {
  const next = slugs.map(encodeURIComponent).join('&');
  const url = next ? `#${next}` : window.location.pathname + window.location.search;
  window.history.replaceState(null, '', url);
}

function shuffleIds(ids: number[]): number[] {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function columnFromChannel(
  channel: Awaited<ReturnType<typeof fetchChannel>>,
  requestedSlug: string,
): StreamColumn {
  const contents = channel.contents ?? [];
  return {
    slug: channel.slug || requestedSlug,
    channel,
    blockOrder: contents.map((b) => b.id),
  };
}

function readDensity(): LayoutDensity {
  return 'focus';
}

interface State {
  columns: StreamColumn[];
  loading: boolean;
  loadingLabel: string | null;
  error: string | null;
  toast: string | null;
  addPanelOpen: boolean;
  density: LayoutDensity;
  savedMixes: SavedMix[];
  selectedBlock: ArenaBlock | null;
  search: {
    open: boolean;
    term: string;
    page: number;
    result: ArenaSearchResponse | null;
  };
  hydrated: boolean;
}

export type StreamState = State;

type Action =
  | { type: 'HYDRATE_START' }
  | { type: 'HYDRATE_DONE'; columns: StreamColumn[]; error?: string }
  | { type: 'SET_LOADING'; loading: boolean; label?: string | null }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'SET_TOAST'; toast: string | null }
  | { type: 'OPEN_ADD' }
  | { type: 'CLOSE_ADD' }
  | { type: 'ADD_COLUMN'; column: StreamColumn }
  | { type: 'REMOVE_COLUMN'; slug: string }
  | { type: 'SHUFFLE_COLUMN'; slug: string }
  | { type: 'REORDER_COLUMNS'; slugs: string[] }
  | { type: 'SEARCH_START'; term: string; page: number }
  | { type: 'SEARCH_SUCCESS'; result: ArenaSearchResponse }
  | { type: 'SEARCH_CLOSE' }
  | { type: 'SET_DENSITY'; density: LayoutDensity }
  | { type: 'SET_SAVED_MIXES'; mixes: SavedMix[] }
  | { type: 'OPEN_BLOCK'; block: ArenaBlock }
  | { type: 'CLOSE_BLOCK' };

const initialState: State = {
  columns: [],
  loading: false,
  loadingLabel: null,
  error: null,
  toast: null,
  addPanelOpen: false,
  density: readDensity(),
  savedMixes: readSavedMixes(),
  selectedBlock: null,
  search: { open: false, term: '', page: 1, result: null },
  hydrated: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'HYDRATE_START':
      return {
        ...state,
        loading: true,
        loadingLabel: 'Loading mix…',
        error: null,
      };
    case 'HYDRATE_DONE':
      return {
        ...state,
        loading: false,
        loadingLabel: null,
        hydrated: true,
        columns: action.columns,
        error: action.error ?? null,
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.loading,
        loadingLabel: action.loading ? action.label ?? 'Loading…' : null,
      };
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false, loadingLabel: null };
    case 'SET_TOAST':
      return { ...state, toast: action.toast };
    case 'OPEN_ADD':
      return { ...state, addPanelOpen: true };
    case 'CLOSE_ADD':
      return { ...state, addPanelOpen: false };
    case 'ADD_COLUMN': {
      if (state.columns.some((c) => c.slug === action.column.slug)) {
        return {
          ...state,
          addPanelOpen: false,
          loading: false,
          loadingLabel: null,
          toast: 'Already in this mix',
        };
      }
      return {
        ...state,
        columns: [...state.columns, action.column],
        addPanelOpen: false,
        loading: false,
        loadingLabel: null,
        error: null,
        toast: `Added ${action.column.channel.title}`,
      };
    }
    case 'REMOVE_COLUMN':
      return {
        ...state,
        columns: state.columns.filter((c) => c.slug !== action.slug),
        toast: 'Removed from mix',
      };
    case 'SHUFFLE_COLUMN':
      return {
        ...state,
        columns: state.columns.map((c) =>
          c.slug === action.slug
            ? { ...c, blockOrder: shuffleIds(c.blockOrder) }
            : c,
        ),
      };
    case 'REORDER_COLUMNS': {
      const map = new Map(state.columns.map((c) => [c.slug, c]));
      const next = action.slugs
        .map((s) => map.get(s))
        .filter((c): c is StreamColumn => Boolean(c));
      return { ...state, columns: next };
    }
    case 'SEARCH_START':
      return {
        ...state,
        loading: true,
        loadingLabel: 'Searching…',
        error: null,
        search: {
          ...state.search,
          open: true,
          term: action.term,
          page: action.page,
        },
      };
    case 'SEARCH_SUCCESS':
      return {
        ...state,
        loading: false,
        loadingLabel: null,
        addPanelOpen: false,
        search: {
          open: true,
          term: action.result.term,
          page: action.result.current_page,
          result: action.result,
        },
      };
    case 'SEARCH_CLOSE':
      return {
        ...state,
        search: { open: false, term: '', page: 1, result: null },
      };
    case 'SET_DENSITY':
      return { ...state, density: action.density };
    case 'SET_SAVED_MIXES':
      return { ...state, savedMixes: action.mixes };
    case 'OPEN_BLOCK':
      return {
        ...state,
        selectedBlock: action.block,
        addPanelOpen: false,
      };
    case 'CLOSE_BLOCK':
      return { ...state, selectedBlock: null };
    default:
      return state;
  }
}

interface StreamContextValue {
  state: State;
  isLab: boolean;
  openAddPanel: () => void;
  closeAddPanel: () => void;
  addChannelBySlug: (slug: string) => Promise<void>;
  addChannelFromSearch: (slugOrId: string) => Promise<void>;
  removeColumn: (slug: string) => void;
  shuffleColumn: (slug: string) => void;
  reorderColumns: (slugs: string[]) => void;
  runSearch: (term: string, page?: number) => Promise<void>;
  closeSearch: () => void;
  clearError: () => void;
  clearToast: () => void;
  loadMixHash: (hash: string) => void;
  resetToIndex: () => void;
  copyMixLink: () => Promise<void>;
  saveCurrentMix: () => void;
  deleteSavedMix: (id: string) => void;
  openBlock: (block: ArenaBlock) => void;
  closeBlock: () => void;
  jumpToColumn: (slug: string) => void;
}

const StreamContext = createContext<StreamContextValue | null>(null);

export function StreamProvider({
  children,
  lab,
}: {
  children: ReactNode;
  /** Seeded state for the component gallery — skips URL hydrate/sync */
  lab?: Partial<State>;
}) {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    ...lab,
    search: { ...initialState.search, ...lab?.search },
  });
  const columnsRef = useRef(state.columns);
  columnsRef.current = state.columns;
  const toastTimer = useRef<number | null>(null);
  const labMode = Boolean(lab);

  const showToast = useCallback((toast: string) => {
    dispatch({ type: 'SET_TOAST', toast });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      dispatch({ type: 'SET_TOAST', toast: null });
    }, 2400);
  }, []);

  useEffect(() => {
    if (labMode) return;

    let active = true;
    let seq = 0;

    const hydrateFromHash = async () => {
      const runId = ++seq;
      const slugs = readHashSlugs();
      const current = columnsRef.current.map((c) => c.slug);

      if (
        slugs.length === current.length &&
        slugs.every((s, i) => current[i] === s)
      ) {
        if (active && runId === seq) {
          dispatch({ type: 'HYDRATE_DONE', columns: columnsRef.current });
        }
        return;
      }

      if (slugs.length === 0) {
        if (active && runId === seq) {
          dispatch({ type: 'HYDRATE_DONE', columns: [] });
        }
        return;
      }

      if (active && runId === seq) dispatch({ type: 'HYDRATE_START' });

      const loaded: { requestSlug: string; column: StreamColumn }[] = [];
      const errors: string[] = [];

      await Promise.all(
        slugs.map(async (slug) => {
          const existing = columnsRef.current.find((c) => c.slug === slug);
          if (existing) {
            loaded.push({ requestSlug: slug, column: existing });
            return;
          }
          try {
            const channel = await fetchChannel(slug);
            if (!active || runId !== seq) return;
            loaded.push({
              requestSlug: slug,
              column: columnFromChannel(channel, slug),
            });
          } catch {
            errors.push(slug);
          }
        }),
      );

      if (!active || runId !== seq) return;

      const ordered = slugs
        .map((slug) => loaded.find((c) => c.requestSlug === slug)?.column)
        .filter((c): c is StreamColumn => Boolean(c));

      dispatch({
        type: 'HYDRATE_DONE',
        columns: ordered,
        error: errors.length ? `Could not load: ${errors.join(', ')}` : undefined,
      });
    };

    void hydrateFromHash();
    window.addEventListener('hashchange', hydrateFromHash);
    return () => {
      active = false;
      window.removeEventListener('hashchange', hydrateFromHash);
    };
  }, [labMode]);

  useEffect(() => {
    if (labMode || !state.hydrated) return;
    writeHashSlugs(state.columns.map((c) => c.slug));
  }, [state.columns, state.hydrated, labMode]);

  useEffect(() => {
    document.documentElement.dataset.density = 'focus';
  }, []);

  const openAddPanel = useCallback(() => dispatch({ type: 'OPEN_ADD' }), []);
  const closeAddPanel = useCallback(() => dispatch({ type: 'CLOSE_ADD' }), []);
  const clearError = useCallback(
    () => dispatch({ type: 'SET_ERROR', error: null }),
    [],
  );
  const clearToast = useCallback(
    () => dispatch({ type: 'SET_TOAST', toast: null }),
    [],
  );

  const loadMixHash = useCallback((hash: string) => {
    const clean = hash.replace(/^#/, '');
    if (!clean) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      return;
    }
    window.location.hash = clean;
  }, []);

  const resetToIndex = useCallback(() => {
    dispatch({ type: 'CLOSE_ADD' });
    dispatch({ type: 'SEARCH_CLOSE' });
    dispatch({ type: 'CLOSE_BLOCK' });
    dispatch({ type: 'SET_ERROR', error: null });
    loadMixHash('');
  }, [loadMixHash]);

  const copyMixLink = useCallback(async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Mix link copied');
    } catch {
      showToast('Could not copy link');
    }
  }, [showToast]);

  const saveCurrentMix = useCallback(() => {
    const slugs = columnsRef.current.map((c) => c.slug);
    if (!slugs.length) {
      showToast('Nothing to save');
      return;
    }
    const defaultName = columnsRef.current
      .map((c) => c.channel.title || c.slug)
      .slice(0, 3)
      .join(' · ');
    const name = window.prompt('Name this mix', defaultName);
    if (!name || !name.trim()) return;
    const hash = slugs.map(encodeURIComponent).join('&');
    const thumbs = collectThumbsFromColumns(columnsRef.current);
    const next: SavedMix[] = [
      {
        id: `${Date.now()}`,
        name: name.trim(),
        hash,
        savedAt: Date.now(),
        thumbs: thumbs.length ? thumbs : undefined,
      },
      ...readSavedMixes(),
    ].slice(0, 40);
    writeSavedMixes(next);
    dispatch({ type: 'SET_SAVED_MIXES', mixes: next });
    showToast('Mix saved on this browser');
  }, [showToast]);

  const deleteSavedMix = useCallback(
    (id: string) => {
      const next = readSavedMixes().filter((m) => m.id !== id);
      writeSavedMixes(next);
      dispatch({ type: 'SET_SAVED_MIXES', mixes: next });
      showToast('Saved mix removed');
    },
    [showToast],
  );

  const openBlock = useCallback((block: ArenaBlock) => {
    dispatch({ type: 'OPEN_BLOCK', block });
  }, []);

  const closeBlock = useCallback(() => {
    dispatch({ type: 'CLOSE_BLOCK' });
  }, []);

  const jumpToColumn = useCallback((slug: string) => {
    const el = document.querySelector(`[data-channel-slug="${slug}"]`);
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, []);

  const addChannelBySlug = useCallback(async (raw: string) => {
    const slug = raw.trim().replace(/^\/+|\/+$/g, '');
    if (!slug) return;
    if (columnsRef.current.some((c) => c.slug === slug)) {
      dispatch({ type: 'CLOSE_ADD' });
      dispatch({ type: 'SET_TOAST', toast: 'Already in this mix' });
      return;
    }
    flushSync(() => {
      dispatch({ type: 'SET_LOADING', loading: true, label: `Loading ${slug}…` });
    });
    try {
      const channel = await fetchChannel(slug);
      dispatch({
        type: 'ADD_COLUMN',
        column: columnFromChannel(channel, slug),
      });
    } catch {
      dispatch({
        type: 'SET_ERROR',
        error: `Could not load channel “${slug}”`,
      });
    }
  }, []);

  const addChannelFromSearch = useCallback(async (slugOrId: string) => {
    flushSync(() => {
      dispatch({
        type: 'SET_LOADING',
        loading: true,
        label: 'Adding channel…',
      });
    });
    try {
      const channel = await fetchChannel(slugOrId);
      const slug = channel.slug || slugOrId;
      if (columnsRef.current.some((c) => c.slug === slug)) {
        dispatch({ type: 'SEARCH_CLOSE' });
        dispatch({ type: 'SET_LOADING', loading: false });
        dispatch({ type: 'SET_TOAST', toast: 'Already in this mix' });
        return;
      }
      dispatch({
        type: 'ADD_COLUMN',
        column: columnFromChannel(channel, slug),
      });
      dispatch({ type: 'SEARCH_CLOSE' });
    } catch {
      dispatch({
        type: 'SET_ERROR',
        error: `Could not add channel ${slugOrId}`,
      });
    }
  }, []);

  const removeColumn = useCallback((slug: string) => {
    dispatch({ type: 'REMOVE_COLUMN', slug });
  }, []);

  const shuffleColumn = useCallback((slug: string) => {
    dispatch({ type: 'SHUFFLE_COLUMN', slug });
    const el = document.querySelector(`[data-channel-slug="${slug}"]`);
    el?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const reorderColumns = useCallback((slugs: string[]) => {
    dispatch({ type: 'REORDER_COLUMNS', slugs });
  }, []);

  const runSearch = useCallback(async (term: string, page = 1) => {
    const q = term.trim();
    if (!q) return;
    dispatch({ type: 'SEARCH_START', term: q, page });
    try {
      const result = await searchChannels(q, page, 24);
      dispatch({ type: 'SEARCH_SUCCESS', result });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const rateLimited = /\b429\b/.test(msg);
      dispatch({
        type: 'SET_ERROR',
        error: rateLimited
          ? `Are.na is rate-limiting requests — try search again in a minute`
          : `Search failed for “${q}”`,
      });
    }
  }, []);

  const closeSearch = useCallback(() => dispatch({ type: 'SEARCH_CLOSE' }), []);

  // Mirror toast from reducer add/remove via effect when state.toast changes from actions
  useEffect(() => {
    if (!state.toast) return;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      dispatch({ type: 'SET_TOAST', toast: null });
    }, 2400);
  }, [state.toast]);

  const value = useMemo(
    () => ({
      state,
      isLab: labMode,
      openAddPanel,
      closeAddPanel,
      addChannelBySlug,
      addChannelFromSearch,
      removeColumn,
      shuffleColumn,
      reorderColumns,
      runSearch,
      closeSearch,
      clearError,
      clearToast,
      loadMixHash,
      resetToIndex,
      copyMixLink,
      saveCurrentMix,
      deleteSavedMix,
      openBlock,
      closeBlock,
      jumpToColumn,
    }),
    [
      state,
      labMode,
      openAddPanel,
      closeAddPanel,
      addChannelBySlug,
      addChannelFromSearch,
      removeColumn,
      shuffleColumn,
      reorderColumns,
      runSearch,
      closeSearch,
      clearError,
      clearToast,
      loadMixHash,
      resetToIndex,
      copyMixLink,
      saveCurrentMix,
      deleteSavedMix,
      openBlock,
      closeBlock,
      jumpToColumn,
    ],
  );

  return (
    <StreamContext.Provider value={value}>{children}</StreamContext.Provider>
  );
}

export function useStreams() {
  const ctx = useContext(StreamContext);
  if (!ctx) throw new Error('useStreams must be used within StreamProvider');
  return ctx;
}
