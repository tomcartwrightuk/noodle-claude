import { put, debounce } from 'redux-saga/effects';
import { saveNote, markSaved } from './editorSlice';
import { updateNoteBody } from '../notes/notesSlice';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ContentBlock } from '../../types/models';

function* handleSaveNote(action: PayloadAction<{ id: string; body: ContentBlock[] }>) {
  const { id, body } = action.payload;
  yield put(updateNoteBody({ id, body }));
  yield put(markSaved());
}

export function* editorSaga() {
  yield debounce(300, saveNote.type, handleSaveNote);
}
