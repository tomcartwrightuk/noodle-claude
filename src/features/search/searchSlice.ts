import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface SearchResult {
  noteId: string;
  matches: {
    field: string;
    snippet: string;
  }[];
  score: number;
}

interface SearchState {
  query: string;
  results: SearchResult[];
  isSearching: boolean;
  recentSearches: string[];
  filters: {
    folderId: string | null;
    tags: string[];
    dateRange: {
      start: string | null;
      end: string | null;
    };
  };
  indexStatus: 'idle' | 'indexing' | 'ready' | 'error';
}

const initialState: SearchState = {
  query: '',
  results: [],
  isSearching: false,
  recentSearches: [],
  filters: {
    folderId: null,
    tags: [],
    dateRange: {
      start: null,
      end: null,
    },
  },
  indexStatus: 'idle',
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery: (state, action: PayloadAction<string>) => {
      state.query = action.payload;
    },

    search: (state, _action: PayloadAction<string>) => {
      state.isSearching = true;
    },

    setResults: (state, action: PayloadAction<SearchResult[]>) => {
      state.results = action.payload;
      state.isSearching = false;
    },

    clearResults: (state) => {
      state.results = [];
      state.query = '';
    },

    addRecentSearch: (state, action: PayloadAction<string>) => {
      const query = action.payload.trim();
      if (!query) return;

      // Remove if already exists
      state.recentSearches = state.recentSearches.filter(s => s !== query);
      // Add to front
      state.recentSearches.unshift(query);
      // Keep only last 10
      state.recentSearches = state.recentSearches.slice(0, 10);
    },

    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },

    setFilter: (state, action: PayloadAction<Partial<SearchState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    clearFilters: (state) => {
      state.filters = initialState.filters;
    },

    setIndexStatus: (state, action: PayloadAction<SearchState['indexStatus']>) => {
      state.indexStatus = action.payload;
    },
  },
});

export const {
  setQuery,
  search,
  setResults,
  clearResults,
  addRecentSearch,
  clearRecentSearches,
  setFilter,
  clearFilters,
  setIndexStatus,
} = searchSlice.actions;

export default searchSlice.reducer;
