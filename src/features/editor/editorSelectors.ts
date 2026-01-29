import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

export const selectEditorState = (state: RootState) => state.editor;

export const selectActiveNoteId = createSelector(
  [selectEditorState],
  (editor) => editor.activeNoteId
);

export const selectIsDirty = createSelector(
  [selectEditorState],
  (editor) => editor.isDirty
);

export const selectLastSavedAt = createSelector(
  [selectEditorState],
  (editor) => editor.lastSavedAt
);
