import { call, put, debounce, select } from 'redux-saga/effects';
import { search, setResults, addRecentSearch } from './searchSlice';
import { searchNotes } from '../../services/search/searchService';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

function* handleSearch(action: PayloadAction<string>) {
  const query = action.payload.trim();

  if (!query) {
    yield put(setResults([]));
    return;
  }

  try {
    const state: RootState = yield select();
    const filters = state.search.filters;

    const results: Awaited<ReturnType<typeof searchNotes>> = yield call(searchNotes, query, filters);
    yield put(setResults(results));
    yield put(addRecentSearch(query));
  } catch (error) {
    console.error('Search failed:', error);
    yield put(setResults([]));
  }
}

export function* searchSaga() {
  yield debounce(200, search.type, handleSearch);
}
