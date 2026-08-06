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
import { fetchChannel, searchChannels } from '../api/arena';
import type {
  ArenaChannel,
  ArenaSearchResponse,
  StreamColumn,
} from '../types/arena';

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

function columnFromChannel(channel: ArenaChannel, requestedSlug: string): StreamColumn {
  const contents = channel.contents ?? [];
  return {
    slug: channel.slug || requestedSlug,
    channel,
    blockOrder: contents.map((b) => b.id),
  };
}

interface State {
  columns: StreamColumn[];
  loading: boolean;
  error: string | null;
  addPanelOpen: boolean;
  search: {
    open: boolean;
    term: string;
    page: number;
    result: ArenaSearchResponse | null;
  };
  hydrated: boolean;
}

type Action =
  | { type: 'HYDRATE_START' }
  | { type: 'HYDRATE_DONE'; columns: StreamColumn[]; error?: string }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'OPEN_ADD' }
  | { type: 'CLOSE_ADD' }
  | { type: 'ADD_COLUMN'; column: StreamColumn }
  | { type: 'REMOVE_COLUMN'; slug: string }
  | { type: 'SHUFFLE_COLUMN'; slug: string }
  | { type: 'REORDER_COLUMNS'; slugs: string[] }
  | { type: 'SEARCH_START'; term: string; page: number }
  | { type: 'SEARCH_SUCCESS'; result: ArenaSearchResponse }
  | { type: 'SEARCH_CLOSE' };

const initialState: State = {
  columns: [],
  loading: false,
  error: null,
  addPanelOpen: false,
  search: { open: false, term: '', page: 1, result: null },
  hydrated: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'HYDRATE_START':
      return { ...state, loading: true, error: null };
    case 'HYDRATE_DONE':
      return {
        ...state,
        loading: false,
        hydrated: true,
        columns: action.columns,
        error: action.error ?? null,
      };
    case 'SET_LOADING':
      return { ...state, loading: action.loading };
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false };
    case 'OPEN_ADD':
      return { ...state, addPanelOpen: true };
    case 'CLOSE_ADD':
      return { ...state, addPanelOpen: false };
    case 'ADD_COLUMN': {
      if (state.columns.some((c) => c.slug === action.column.slug)) {
        return { ...state, addPanelOpen: false, loading: false };
      }
      return {
        ...state,
        columns: [...state.columns, action.column],
        addPanelOpen: false,
        loading: false,
        error: null,
      };
    }
    case 'REMOVE_COLUMN':
      return {
        ...state,
        columns: state.columns.filter((c) => c.slug !== action.slug),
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
    default:
      return state;
  }
}

interface StreamContextValue {
  state: State;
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
}

const StreamContext = createContext<StreamContextValue | null>(null);

export function StreamProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const columnsRef = useRef(state.columns);
  columnsRef.current = state.columns;

  // Hydrate from URL hash on mount + when the hash changes
  useEffect(() => {
    let active = true;
    let seq = 0;

    const hydrateFromHash = async () => {
      const runId = ++seq;
      const slugs = readHashSlugs();
      const current = columnsRef.current.map((c) => c.slug);

      // Skip if already showing exactly these slugs (order-sensitive)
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
          // Reuse already-loaded columns when possible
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
  }, []);

  // Sync hash when columns change (after hydrate)
  useEffect(() => {
    if (!state.hydrated) return;
    writeHashSlugs(state.columns.map((c) => c.slug));
  }, [state.columns, state.hydrated]);

  const openAddPanel = useCallback(() => dispatch({ type: 'OPEN_ADD' }), []);
  const closeAddPanel = useCallback(() => dispatch({ type: 'CLOSE_ADD' }), []);
  const clearError = useCallback(
    () => dispatch({ type: 'SET_ERROR', error: null }),
    [],
  );

  const addChannelBySlug = useCallback(async (raw: string) => {
    const slug = raw.trim().replace(/^\/+|\/+$/g, '');
    if (!slug) return;
    if (columnsRef.current.some((c) => c.slug === slug)) {
      dispatch({ type: 'CLOSE_ADD' });
      return;
    }
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const channel = await fetchChannel(slug);
      dispatch({
        type: 'ADD_COLUMN',
        column: columnFromChannel(channel, channel.slug || slug),
      });
    } catch {
      dispatch({
        type: 'SET_ERROR',
        error: `Could not load channel “${slug}”`,
      });
    }
  }, []);

  const addChannelFromSearch = useCallback(async (slugOrId: string) => {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const channel = await fetchChannel(slugOrId);
      const slug = channel.slug || slugOrId;
      if (columnsRef.current.some((c) => c.slug === slug)) {
        dispatch({ type: 'SEARCH_CLOSE' });
        dispatch({ type: 'SET_LOADING', loading: false });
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
    } catch {
      dispatch({ type: 'SET_ERROR', error: `Search failed for “${q}”` });
    }
  }, []);

  const closeSearch = useCallback(() => dispatch({ type: 'SEARCH_CLOSE' }), []);

  const value = useMemo(
    () => ({
      state,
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
    }),
    [
      state,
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
