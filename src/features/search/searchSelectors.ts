import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

export const selectSearchState = (state: RootState) => state.search;

export const selectQuery = createSelector(
  [selectSearchState],
  (search) => search.query
);

export const selectResults = createSelector(
  [selectSearchState],
  (search) => search.results
);

export const selectIsSearching = createSelector(
  [selectSearchState],
  (search) => search.isSearching
);

export const selectRecentSearches = createSelector(
  [selectSearchState],
  (search) => search.recentSearches
);

export const selectFilters = createSelector(
  [selectSearchState],
  (search) => search.filters
);

export const selectIndexStatus = createSelector(
  [selectSearchState],
  (search) => search.indexStatus
);
