import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ContentBlock } from '../../types/models';

interface EditorState {
  activeNoteId: string | null;
  isDirty: boolean;
  lastSavedAt: string | null;
  // Undo/redo is handled by Slate's history plugin
}

const initialState: EditorState = {
  activeNoteId: null,
  isDirty: false,
  lastSavedAt: null,
};

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setActiveNote: (state, action: PayloadAction<string | null>) => {
      state.activeNoteId = action.payload;
      state.isDirty = false;
    },

    setDirty: (state, action: PayloadAction<boolean>) => {
      state.isDirty = action.payload;
    },

    markSaved: (state) => {
      state.isDirty = false;
      state.lastSavedAt = new Date().toISOString();
    },

    closeEditor: (state) => {
      state.activeNoteId = null;
      state.isDirty = false;
    },

    // Action to trigger save (handled by saga)
    saveNote: (state, _action: PayloadAction<{ id: string; body: ContentBlock[] }>) => {
      state.isDirty = true;
    },
  },
});

export const {
  setActiveNote,
  setDirty,
  markSaved,
  closeEditor,
  saveNote,
} = editorSlice.actions;

export default editorSlice.reducer;
