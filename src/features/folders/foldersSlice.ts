import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Folder, SmartFolder, SmartFolderRule } from '../../types/models';

interface FoldersState {
  byId: Record<string, Folder>;
  allIds: string[];
  smartFolders: SmartFolder[];
  isLoading: boolean;
  error: string | null;
}

const initialState: FoldersState = {
  byId: {},
  allIds: [],
  smartFolders: [],
  isLoading: false,
  error: null,
};

const foldersSlice = createSlice({
  name: 'folders',
  initialState,
  reducers: {
    setFolders: (state, action: PayloadAction<Folder[]>) => {
      state.byId = {};
      state.allIds = [];
      for (const folder of action.payload) {
        if (folder.type === 'smart') {
          state.smartFolders.push(folder as SmartFolder);
        } else {
          state.byId[folder.id] = folder;
          state.allIds.push(folder.id);
        }
      }
    },

    createFolder: (state, action: PayloadAction<Folder>) => {
      const folder = action.payload;
      state.byId[folder.id] = folder;
      state.allIds.push(folder.id);
    },

    updateFolder: (state, action: PayloadAction<{ id: string; changes: Partial<Folder> }>) => {
      const { id, changes } = action.payload;
      if (state.byId[id]) {
        state.byId[id] = {
          ...state.byId[id],
          ...changes,
          updatedAt: new Date().toISOString(),
        };
      }
    },

    deleteFolder: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.byId[id];
      state.allIds = state.allIds.filter(folderId => folderId !== id);
    },

    reorderFolders: (state, action: PayloadAction<string[]>) => {
      state.allIds = action.payload;
      // Update sort order
      action.payload.forEach((id, index) => {
        if (state.byId[id]) {
          state.byId[id].sortOrder = index;
        }
      });
    },

    createSmartFolder: (state, action: PayloadAction<{ name: string; rules: SmartFolderRule[] }>) => {
      const { name, rules } = action.payload;
      const smartFolder: SmartFolder = {
        id: crypto.randomUUID(),
        name,
        parentFolderId: null,
        type: 'smart',
        sortOrder: state.smartFolders.length,
        rules,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      state.smartFolders.push(smartFolder);
    },

    updateSmartFolder: (state, action: PayloadAction<{ id: string; changes: Partial<SmartFolder> }>) => {
      const { id, changes } = action.payload;
      const index = state.smartFolders.findIndex(f => f.id === id);
      if (index !== -1) {
        state.smartFolders[index] = {
          ...state.smartFolders[index],
          ...changes,
          updatedAt: new Date().toISOString(),
        };
      }
    },

    deleteSmartFolder: (state, action: PayloadAction<string>) => {
      state.smartFolders = state.smartFolders.filter(f => f.id !== action.payload);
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
  setFolders,
  createFolder,
  updateFolder,
  deleteFolder,
  reorderFolders,
  createSmartFolder,
  updateSmartFolder,
  deleteSmartFolder,
  setLoading,
  setError,
} = foldersSlice.actions;

export default foldersSlice.reducer;
