import { call, put, takeLatest } from 'redux-saga/effects';
import { initializeApp, initializeAppSuccess, initializeAppFailure } from './appSlice';
import { setNotes } from '../notes/notesSlice';
import { setFolders } from '../folders/foldersSlice';
import { db } from '../../services/persistence/database';
import { initializeSearchIndex } from '../../services/search/searchService';
import type { Note, Folder } from '../../types/models';

function* handleInitializeApp() {
  try {
    // Load all data from IndexedDB
    const notes: Note[] = yield call(() => db.notes.toArray());
    const folders: Folder[] = yield call(() => db.folders.toArray());

    // Set data in Redux
    yield put(setNotes(notes));
    yield put(setFolders(folders));

    // Initialize search index
    yield call(initializeSearchIndex, notes);

    yield put(initializeAppSuccess());
  } catch (error) {
    console.error('Failed to initialize app:', error);
    yield put(initializeAppFailure(error instanceof Error ? error.message : 'Unknown error'));
  }
}

export function* appSaga() {
  yield takeLatest(initializeApp.type, handleInitializeApp);
}
