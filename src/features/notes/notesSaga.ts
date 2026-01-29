import { call, put, takeEvery, debounce, select } from 'redux-saga/effects';
import {
  createNote,
  updateNote,
  updateNoteBody,
  deleteNote,
  restoreNote,
  permanentlyDeleteNote,
  togglePinNote,
  toggleLockNote,
  moveNoteToFolder,
  setNoteTags,
} from './notesSlice';
import { db } from '../../services/persistence/database';
import { updateSearchIndex, removeFromSearchIndex } from '../../services/search/searchService';
import { extractTags } from '../../types/models';
import type { Note } from '../../types/models';
import type { RootState } from '../../store';
import type { PayloadAction } from '@reduxjs/toolkit';

function* persistNote(action: PayloadAction<Note>) {
  try {
    yield call([db.notes, 'put'], action.payload);
    yield call(updateSearchIndex, action.payload);
  } catch (error) {
    console.error('Failed to persist note:', error);
  }
}

function* persistNoteUpdate(action: PayloadAction<{ id: string; changes?: Partial<Note>; body?: Note['body'] }>) {
  try {
    const state: RootState = yield select();
    const note = state.notes.byId[action.payload.id];
    if (note) {
      yield call([db.notes, 'put'], note);
      yield call(updateSearchIndex, note);

      // Extract and update tags if body changed
      if ('body' in action.payload) {
        const tags = extractTags(note.body);
        yield put(setNoteTags({ id: note.id, tags }));
      }
    }
  } catch (error) {
    console.error('Failed to persist note update:', error);
  }
}

function* persistNoteDelete(action: PayloadAction<string>) {
  try {
    const state: RootState = yield select();
    const note = state.notes.byId[action.payload];
    if (note) {
      yield call([db.notes, 'put'], note);
    }
  } catch (error) {
    console.error('Failed to persist note deletion:', error);
  }
}

function* handlePermanentDelete(action: PayloadAction<string>) {
  try {
    yield call([db.notes, 'delete'], action.payload);
    yield call(removeFromSearchIndex, action.payload);
  } catch (error) {
    console.error('Failed to permanently delete note:', error);
  }
}

export function* notesSaga() {
  yield takeEvery(createNote.type, persistNote);
  yield takeEvery(updateNote.type, persistNoteUpdate);
  yield debounce(500, updateNoteBody.type, persistNoteUpdate);
  yield takeEvery(deleteNote.type, persistNoteDelete);
  yield takeEvery(restoreNote.type, persistNoteUpdate);
  yield takeEvery(permanentlyDeleteNote.type, handlePermanentDelete);
  yield takeEvery(togglePinNote.type, persistNoteUpdate);
  yield takeEvery(toggleLockNote.type, persistNoteUpdate);
  yield takeEvery(moveNoteToFolder.type, persistNoteUpdate);
}
