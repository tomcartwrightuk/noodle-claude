import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Note, ContentBlock } from '../../types/models';

interface NotesState {
  byId: Record<string, Note>;
  allIds: string[];
  isLoading: boolean;
  error: string | null;
}

const initialState: NotesState = {
  byId: {},
  allIds: [],
  isLoading: false,
  error: null,
};

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    setNotes: (state, action: PayloadAction<Note[]>) => {
      state.byId = {};
      state.allIds = [];
      for (const note of action.payload) {
        state.byId[note.id] = note;
        state.allIds.push(note.id);
      }
    },

    createNote: (state, action: PayloadAction<Note>) => {
      const note = action.payload;
      state.byId[note.id] = note;
      state.allIds.unshift(note.id);
    },

    updateNote: (state, action: PayloadAction<{ id: string; changes: Partial<Note> }>) => {
      const { id, changes } = action.payload;
      if (state.byId[id]) {
        state.byId[id] = {
          ...state.byId[id],
          ...changes,
          updatedAt: new Date().toISOString(),
        };
      }
    },

    updateNoteBody: (state, action: PayloadAction<{ id: string; body: ContentBlock[] }>) => {
      const { id, body } = action.payload;
      if (state.byId[id]) {
        state.byId[id].body = body;
        state.byId[id].updatedAt = new Date().toISOString();
      }
    },

    deleteNote: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.byId[id]) {
        state.byId[id].deletedAt = new Date().toISOString();
      }
    },

    restoreNote: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.byId[id]) {
        state.byId[id].deletedAt = null;
      }
    },

    permanentlyDeleteNote: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.byId[id];
      state.allIds = state.allIds.filter(noteId => noteId !== id);
    },

    togglePinNote: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.byId[id]) {
        state.byId[id].isPinned = !state.byId[id].isPinned;
        state.byId[id].updatedAt = new Date().toISOString();
      }
    },

    toggleLockNote: (state, action: PayloadAction<{ id: string; lockType?: 'webauthn' | 'passcode' | null }>) => {
      const { id, lockType } = action.payload;
      if (state.byId[id]) {
        const note = state.byId[id];
        note.isLocked = !note.isLocked;
        note.lockType = note.isLocked ? (lockType || 'passcode') : null;
        note.updatedAt = new Date().toISOString();
      }
    },

    moveNoteToFolder: (state, action: PayloadAction<{ id: string; folderId: string | null }>) => {
      const { id, folderId } = action.payload;
      if (state.byId[id]) {
        state.byId[id].folderId = folderId;
        state.byId[id].updatedAt = new Date().toISOString();
      }
    },

    setNoteTags: (state, action: PayloadAction<{ id: string; tags: string[] }>) => {
      const { id, tags } = action.payload;
      if (state.byId[id]) {
        state.byId[id].tags = tags;
      }
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setNotes,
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
  setLoading,
  setError,
} = notesSlice.actions;

export default notesSlice.reducer;
